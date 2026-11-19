"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { currentAdmin } from "@/lib/admin/auth";
import {
  historyCheckProvider,
  historyCheckUnavailableReason,
  runProvenance,
  type ProvenanceResult,
} from "@/lib/adapters/provenance";

/**
 * Recording an offer a person has decided on.
 *
 * Named "record", not "make", and that is not cosmetic: nothing in this
 * repository calculates an offer. The number arrives as keystrokes from
 * someone who has looked at the car, and this function's only job is to
 * write it down, stamp who wrote it, and leave an audit trail.
 * test/constraints.test.ts fails the build on any function named as
 * though it produced one.
 *
 * The offer does not change once sent. There is deliberately no action
 * here that edits an offer's amount — a wrong figure is superseded by a
 * new row, so the history of what the seller was told stays intact.
 */

async function actor(): Promise<string> {
  const admin = await currentAdmin();
  if (!admin) throw new Error("not signed in");
  return admin.email;
}

const offerSchema = z.object({
  leadId: z.string().uuid(),
  amount: z.coerce.number().int().min(1).max(1_000_000),
  validUntil: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .or(z.literal("")),
  channel: z.enum(["export", "domestic"]),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

export async function recordOffer(formData: FormData) {
  const email = await actor();
  const parsed = offerSchema.safeParse({
    leadId: formData.get("leadId"),
    amount: formData.get("amount"),
    validUntil: formData.get("validUntil") ?? "",
    channel: formData.get("channel"),
    notes: formData.get("notes") ?? "",
  });
  if (!parsed.success) return;

  const { leadId, amount, validUntil, channel, notes } = parsed.data;

  await db().from("offers").insert({
    lead_id: leadId,
    made_by: email,
    amount,
    valid_until: validUntil || null,
    channel,
    status: "sent",
    notes: notes || null,
  });

  // The channel actually chosen, as distinct from the one recommended.
  await db()
    .from("leads")
    .update({
      status: "offered",
      channel_decided: channel,
      updated_at: new Date().toISOString(),
    })
    .eq("id", leadId);

  await db().from("audit_log").insert({
    actor: email,
    lead_id: leadId,
    action: "offer.recorded",
    after: { amount, channel, valid_until: validUntil || null },
  });

  revalidatePath(`/admin/leads/${leadId}`);
  revalidatePath("/admin/pipeline");
}

const statusSchema = z.object({
  leadId: z.string().uuid(),
  offerId: z.string().uuid(),
  status: z.enum(["accepted", "declined", "expired"]),
});

/** The seller's answer. Accepting an offer is what sets the purchase price. */
export async function setOfferOutcome(formData: FormData) {
  const email = await actor();
  const parsed = statusSchema.safeParse({
    leadId: formData.get("leadId"),
    offerId: formData.get("offerId"),
    status: formData.get("status"),
  });
  if (!parsed.success) return;

  const { leadId, offerId, status } = parsed.data;

  const { data: before } = await db()
    .from("offers")
    .select("status, amount")
    .eq("id", offerId)
    .maybeSingle();

  await db().from("offers").update({ status }).eq("id", offerId);

  if (status === "accepted") {
    await db()
      .from("leads")
      .update({ status: "accepted", updated_at: new Date().toISOString() })
      .eq("id", leadId);
  } else if (status === "declined") {
    await db()
      .from("leads")
      .update({ status: "declined", updated_at: new Date().toISOString() })
      .eq("id", leadId);
  }

  await db().from("audit_log").insert({
    actor: email,
    lead_id: leadId,
    action: "offer.outcome",
    before: before ?? null,
    after: { status },
  });

  revalidatePath(`/admin/leads/${leadId}`);
  revalidatePath("/admin/pipeline");
}

const noteSchema = z.object({
  leadId: z.string().uuid(),
  body: z.string().trim().min(1).max(2000),
});

/**
 * A note an operator types after a call.
 *
 * It goes into `audit_log` rather than a table of its own, because a
 * note is an event: it happened at a time, somebody wrote it, and the
 * only place anyone looks for "what happened to this car" is the
 * timeline. A separate notes list would mean reading two columns and
 * mentally interleaving them by timestamp.
 *
 * Nothing here is editable or deletable for the same reason the offer
 * amount is not: a record that can be quietly rewritten answers no
 * question a month later. A correction is a second note.
 */
export async function addLeadNote(formData: FormData) {
  const email = await actor();
  const parsed = noteSchema.safeParse({
    leadId: formData.get("leadId"),
    body: formData.get("body"),
  });
  if (!parsed.success) return;

  await db().from("audit_log").insert({
    actor: email,
    lead_id: parsed.data.leadId,
    action: "lead.note",
    after: { body: parsed.data.body },
  });

  revalidatePath(`/admin/leads/${parsed.data.leadId}`);
}

const historyCheckSchema = z.object({ leadId: z.string().uuid() });

export interface HistoryCheckResult {
  ok: boolean;
  message: string;
}

/**
 * Run the vehicle history check on one lead, because a person pressed
 * the button. Owner's decision, 19 November 2026.
 *
 * Paid per run, so it follows the rule every paid check here follows:
 * nothing calls this automatically, the button sits behind a confirm
 * dialog, and the run is written to audit_log with who ran it. Accepted
 * leads only — that is when a check protects a purchase rather than
 * satisfying curiosity, and it keeps the spend tied to cars we are
 * actually about to buy.
 */
export async function runHistoryCheck(input: unknown): Promise<HistoryCheckResult> {
  let email: string;
  try {
    email = await actor();
  } catch {
    return { ok: false, message: "You are not signed in." };
  }

  const parsed = historyCheckSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "That lead is not valid." };
  const { leadId } = parsed.data;

  const reason = historyCheckUnavailableReason();
  if (reason) return { ok: false, message: reason };

  const { data: lead } = await db()
    .from("leads")
    .select("reg, status")
    .eq("id", leadId)
    .maybeSingle();
  if (!lead) return { ok: false, message: "That lead no longer exists." };
  if (lead.status !== "accepted") {
    return {
      ok: false,
      message: "A history check can only be run once the seller has accepted an offer.",
    };
  }

  let result: ProvenanceResult;
  try {
    result = await runProvenance(lead.reg as string);
  } catch (error) {
    console.error("history check failed", error);
    return { ok: false, message: "The history check did not complete. Nothing was charged to the lead." };
  }

  const provider = historyCheckProvider() ?? "unknown";
  const { error } = await db().from("provenance_checks").insert({
    lead_id: leadId,
    provider,
    run_by: email,
    finance_outstanding: result.financeOutstanding,
    write_off_category: result.writeOffCategory,
    stolen: result.stolen,
    mileage_anomaly: result.mileageAnomaly,
    plate_changes: result.plateChanges,
    keepers: result.keepers,
    raw: result.raw,
    cost_pence: result.costPence,
  });
  if (error) {
    console.error("history check insert failed", error);
    return { ok: false, message: "The check ran but could not be saved." };
  }

  await db().from("audit_log").insert({
    actor: email,
    lead_id: leadId,
    action: "history.check",
    after: {
      provider,
      finance_outstanding: result.financeOutstanding,
      write_off_category: result.writeOffCategory,
      stolen: result.stolen,
      cost_pence: result.costPence,
    },
  });

  revalidatePath(`/admin/leads/${leadId}`);
  return { ok: true, message: "History check complete." };
}
