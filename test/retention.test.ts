import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { freshDb } from "./db";
import { RETENTION } from "@/config/retention";

/**
 * The retention rules, run against the real migrations in PGlite.
 *
 * Alex's periods (12 November 2026, settled 4 December 2026): bought
 * cars are kept 6 years for HMRC and then deleted; unsold enquiries lose
 * their personal details 12 months after their last activity; every
 * transcript, voice or text, goes after 90 days. The function is tested
 * here at a fixed "now" so every boundary is exact.
 *
 * The property that matters most is the one a deletion job can get
 * wrong silently: a car we bought is never touched before its six years
 * are up, however old its enquiry is.
 */

const NOW = "2026-11-12T12:00:00Z";
const ago = (days: number) =>
  new Date(Date.parse(NOW) - days * 86_400_000).toISOString();

let db: PGlite;

const LEAD = {
  oldUnsold: "10000000-0000-0000-0000-000000000001",
  recentUnsold: "10000000-0000-0000-0000-000000000002",
  boughtFiveYears: "10000000-0000-0000-0000-000000000003",
  boughtSevenYears: "10000000-0000-0000-0000-000000000004",
  collectedTwoYears: "10000000-0000-0000-0000-000000000005",
  activeSharing: "10000000-0000-0000-0000-000000000006",
  boughtSevenYearsPhotos: "10000000-0000-0000-0000-000000000008",
};
const VEH = {
  oldUnsold: "20000000-0000-0000-0000-000000000001",
  shared: "20000000-0000-0000-0000-000000000002",
  sold: "20000000-0000-0000-0000-000000000003",
};

async function run(dryRun: boolean) {
  const { rows } = await db.query<{ r: Record<string, unknown> }>(
    "select retention_apply($1, $2, $3, $4, $5) as r",
    [dryRun, RETENTION.unsoldMonths, RETENTION.soldYears, RETENTION.transcriptDays, NOW],
  );
  return rows[0].r;
}

async function lead(id: string) {
  const { rows } = await db.query<Record<string, unknown>>(
    "select * from leads where id = $1",
    [id],
  );
  return rows[0];
}

beforeAll(async () => {
  db = await freshDb();
  await db.exec(`
    insert into vehicles (id, reg, make, model) values
      ('${VEH.oldUnsold}', 'OLD1AAA', 'LAND ROVER', 'DISCOVERY SPORT'),
      ('${VEH.shared}',    'SHR1AAA', 'LEXUS', 'RX 450H'),
      ('${VEH.sold}',      'SLD1AAA', 'LAND ROVER', 'DEFENDER');
  `);
  const insert = async (
    id: string,
    status: string,
    days: number,
    extra: { vehicle?: string; soldOnDays?: number } = {},
  ) => {
    await db.query(
      `insert into leads (id, reg, status, vehicle_id, name, phone, email, postcode,
         contact_window, reason_for_sale, others_approached, fair_price_in_mind, notes,
         marketing_consent, mileage_reported, created_at, updated_at, sold_on, completed_at)
       values ($1, 'AB12CDE', $2::lead_status, $3, 'Sam Seller', '07700 900123',
         'sam@example.com', 'SW1A 1AA', 'Evenings', 'Moving abroad', 'One other',
         15000, 'Rang twice', true, 61000, $4, $4, $5, $4)`,
      [
        id,
        status,
        extra.vehicle ?? null,
        ago(days),
        extra.soldOnDays === undefined ? null : ago(extra.soldOnDays).slice(0, 10),
      ],
    );
  };
  await insert(LEAD.oldUnsold, "lost", 400, { vehicle: VEH.oldUnsold });
  await insert(LEAD.recentUnsold, "contacted", 200);
  await insert(LEAD.boughtFiveYears, "sold", 5 * 365, { soldOnDays: 5 * 365 - 30 });
  await insert(LEAD.boughtSevenYears, "sold", 7 * 365, {
    vehicle: VEH.sold,
    soldOnDays: 7 * 365 - 30,
  });
  await insert(LEAD.boughtSevenYearsPhotos, "shipped", 7 * 365);
  await insert(LEAD.collectedTwoYears, "collected", 2 * 365);
  await insert(LEAD.activeSharing, "new", 10, { vehicle: VEH.shared });
  // The old unsold lead shares nothing; a second, old lead shares the
  // vehicle the active one points at.
  await db.query(
    `insert into leads (id, reg, status, vehicle_id, created_at, updated_at)
     values ('10000000-0000-0000-0000-000000000007', 'SHR1AAA', 'lost', $1, $2, $2)`,
    [VEH.shared, ago(500)],
  );

  await db.query(
    `insert into offers (lead_id, made_by, amount, notes) values ($1, 'alex', 18500, 'Seller wants cash quickly')`,
    [LEAD.oldUnsold],
  );
  await db.query(
    `insert into audit_log (actor, lead_id, action, after) values
       ('alex', $1, 'lead.note', '{"body":"Sam said call after 6"}'),
       ('alex', $1, 'lead.status', '{"status":"lost","reason":"price","note":"Sam took another offer"}')`,
    [LEAD.oldUnsold],
  );
  await db.query(
    `insert into photos (lead_id, blob_url) values ($1, 'https://blob.example/old-1.jpg'), ($1, 'https://blob.example/old-2.jpg'), ($2, 'https://blob.example/sold-1.jpg')`,
    [LEAD.oldUnsold, LEAD.boughtSevenYearsPhotos],
  );
  await db.query(
    `insert into offers (lead_id, made_by, amount) values ($1, 'alex', 41000)`,
    [LEAD.boughtSevenYears],
  );
  await db.query(
    `insert into audit_log (actor, lead_id, action, after) values ('alex', $1, 'lead.note', '{"body":"Paid in full"}')`,
    [LEAD.boughtSevenYears],
  );
  await db.query(
    `insert into conversations (lead_id, mode, started_at, transcript, voice_transcript, structured_notes) values
       ($1, 'voice', $2, '[{"role":"user","text":"hi"}]', '[{"t":"hi"}]', '[{"note":"keen"}]'),
       ($1, 'text',  $2, '[{"role":"user","text":"hello"}]', null, '[{"note":"keen"}]'),
       ($3, 'text',  $4, '[{"role":"user","text":"old"}]', null, null)`,
    [LEAD.activeSharing, ago(120), LEAD.oldUnsold, ago(400)],
  );
});

afterAll(async () => {
  await db.close();
});

describe("a dry run", () => {
  it("reports what it would do and changes nothing", async () => {
    const summary = await run(true);
    expect(summary.dry_run).toBe(true);
    // old unsold + the old lead sharing a vehicle
    expect(summary.unsold_leads).toBe(2);
    expect(summary.sold_leads).toBe(2);
    expect(summary.sold_leads_deleted).toBe(0);
    expect(summary.sold_leads_awaiting_photos).toBe(1);
    expect(summary.photos).toBe(3);
    // Voice and text alike: two on the live lead, one on the old one.
    expect(summary.transcripts).toBe(3);

    const untouched = await lead(LEAD.oldUnsold);
    expect(untouched.name).toBe("Sam Seller");
    expect(untouched.redacted_at).toBeNull();
    expect(await lead(LEAD.boughtSevenYears)).toBeDefined();
  });

  it("still writes its audit row", async () => {
    const { rows } = await db.query<{ after: { dry_run: boolean } }>(
      "select after from audit_log where action = 'retention.run'",
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].after.dry_run).toBe(true);
  });
});

describe("an enforcing run", () => {
  let summary: Record<string, unknown>;
  beforeAll(async () => {
    summary = await run(false);
  });

  it("removes the personal details from an unsold enquiry over 12 months old", async () => {
    const row = await lead(LEAD.oldUnsold);
    for (const field of [
      "name", "phone", "email", "contact_window", "reason_for_sale",
      "others_approached", "fair_price_in_mind", "notes",
    ]) {
      expect(row[field], field).toBeNull();
    }
    expect(row.reg).toBe("REDACTED");
    expect(row.marketing_consent).toBe(false);
    expect(row.redacted_at).not.toBeNull();
  });

  it("keeps what Alex said to keep", async () => {
    const row = await lead(LEAD.oldUnsold);
    expect(row.postcode).toBe("SW"); // the postcode area only
    expect(row.mileage_reported).toBe(61000);
    expect(row.status).toBe("lost");
    const offer = await db.query<{ amount: number; notes: string | null }>(
      "select amount, notes from offers where lead_id = $1",
      [LEAD.oldUnsold],
    );
    expect(offer.rows[0].amount).toBe(18500);
    expect(offer.rows[0].notes).toBeNull();
    const vehicle = await db.query<{ reg: string; make: string; model: string }>(
      "select reg, make, model from vehicles where id = $1",
      [VEH.oldUnsold],
    );
    expect(vehicle.rows[0].make).toBe("LAND ROVER");
    expect(vehicle.rows[0].model).toBe("DISCOVERY SPORT");
    expect(vehicle.rows[0].reg).toMatch(/^REDACTED-/);
  });

  it("strips staff notes and transcripts tied to the enquiry", async () => {
    const audit = await db.query<{ action: string; after: Record<string, unknown> }>(
      "select action, after from audit_log where lead_id = $1 order by action",
      [LEAD.oldUnsold],
    );
    const note = audit.rows.find((r) => r.action === "lead.note");
    const status = audit.rows.find((r) => r.action === "lead.status");
    expect(note?.after.body).toBe("[removed by retention]");
    expect(status?.after.note).toBeUndefined();
    expect(status?.after.reason).toBe("price");
    const convo = await db.query<{ transcript: unknown }>(
      "select transcript from conversations where lead_id = $1",
      [LEAD.oldUnsold],
    );
    expect(convo.rows.every((r) => r.transcript === null)).toBe(true);
  });

  it("returns the photo files for the caller to delete", async () => {
    expect([...(summary.photo_urls as string[])].sort()).toEqual([
      "https://blob.example/old-1.jpg",
      "https://blob.example/old-2.jpg",
      "https://blob.example/sold-1.jpg",
    ]);
  });

  it("leaves a recent unsold enquiry alone", async () => {
    const row = await lead(LEAD.recentUnsold);
    expect(row.name).toBe("Sam Seller");
    expect(row.redacted_at).toBeNull();
  });

  it("never touches a bought car before its six years are up", async () => {
    for (const id of [LEAD.boughtFiveYears, LEAD.collectedTwoYears]) {
      const row = await lead(id);
      expect(row.name, id).toBe("Sam Seller");
      expect(row.phone, id).toBe("07700 900123");
      expect(row.redacted_at, id).toBeNull();
    }
  });

  it("deletes a bought car once it is past six years", async () => {
    expect(summary.sold_leads_deleted).toBe(1);
    expect(await lead(LEAD.boughtSevenYears)).toBeUndefined();
    const children = await db.query(
      `select 1 from offers where lead_id = $1
       union all select 1 from audit_log where lead_id = $1`,
      [LEAD.boughtSevenYears],
    );
    expect(children.rows).toHaveLength(0);
    // Its staff note is gone too, not left behind with a null lead_id.
    const orphaned = await db.query(
      "select 1 from audit_log where after->>'body' = 'Paid in full'",
    );
    expect(orphaned.rows).toHaveLength(0);
    const vehicle = await db.query("select 1 from vehicles where id = $1", [VEH.sold]);
    expect(vehicle.rows).toHaveLength(0);
  });

  it("keeps a bought car's record until its photos are gone", async () => {
    // Deleting the row first would leave the file in storage with
    // nothing pointing at it.
    const row = await lead(LEAD.boughtSevenYearsPhotos);
    expect(row).toBeDefined();
    expect(row.name).toBe("Sam Seller");
    expect(summary.sold_leads_awaiting_photos).toBe(1);
  });

  it("keeps a vehicle's registration while a live enquiry still uses it", async () => {
    const vehicle = await db.query<{ reg: string }>(
      "select reg from vehicles where id = $1",
      [VEH.shared],
    );
    expect(vehicle.rows[0].reg).toBe("SHR1AAA");
  });

  it("clears every transcript over 90 days old, voice and text", async () => {
    const convo = await db.query<{ mode: string; transcript: unknown; voice_transcript: unknown; structured_notes: unknown }>(
      "select mode, transcript, voice_transcript, structured_notes from conversations where lead_id = $1 order by mode",
      [LEAD.activeSharing],
    );
    const text = convo.rows.find((r) => r.mode === "text");
    const voice = convo.rows.find((r) => r.mode === "voice");
    expect(voice?.transcript).toBeNull();
    expect(voice?.voice_transcript).toBeNull();
    // The lead is live, so its notes stay; only the recording goes.
    expect(voice?.structured_notes).not.toBeNull();
    expect(text?.transcript).toBeNull();
    expect(text?.structured_notes).not.toBeNull();
  });

  it("deletes the waiting bought car on the run after its photos go", async () => {
    // What lib/retention.ts does with the URLs: file, then row.
    await db.query("delete from photos where lead_id = $1", [LEAD.boughtSevenYearsPhotos]);
    const again = await run(false);
    expect(again.unsold_leads).toBe(0);
    expect(again.sold_leads_deleted).toBe(1);
    expect(await lead(LEAD.boughtSevenYearsPhotos)).toBeUndefined();
  });

  it("finds nothing left after that, and logs every run", async () => {
    const last = await run(false);
    expect(last.unsold_leads).toBe(0);
    expect(last.sold_leads).toBe(0);
    const { rows } = await db.query("select 1 from audit_log where action = 'retention.run'");
    expect(rows).toHaveLength(4);
  });
});

describe("who may run it", () => {
  it("is not callable by anon or authenticated", async () => {
    for (const role of ["anon", "authenticated"]) {
      await db.exec(`set role ${role}`);
      let denied = "";
      try {
        await run(true);
      } catch (error) {
        denied = error instanceof Error ? error.message : String(error);
      }
      await db.exec("reset role");
      expect(denied, role).toMatch(/permission denied/i);
    }
  });
});

describe("one source for the periods", () => {
  it("is config/retention.ts, read by the job and the privacy page", () => {
    const job = readFileSync(join("lib", "retention.ts"), "utf8");
    const privacy = readFileSync(join("app", "(site)", "privacy", "page.tsx"), "utf8");
    expect(job).toMatch(/RETENTION\.unsoldMonths/);
    expect(job).toMatch(/RETENTION\.soldYears/);
    expect(job).toMatch(/RETENTION\.transcriptDays/);
    expect(privacy).toMatch(/RETENTION\.soldYears/);
    expect(privacy).toMatch(/RETENTION\.unsoldMonths/);
    expect(privacy).toMatch(/RETENTION\.transcriptDays/);
    expect(RETENTION).toEqual({ soldYears: 6, unsoldMonths: 12, transcriptDays: 90 });
  });

  it("is a dry run unless RETENTION_ENFORCE is set", () => {
    const job = readFileSync(join("lib", "retention.ts"), "utf8");
    expect(job).toMatch(/process\.env\.RETENTION_ENFORCE === "true"/);
    const route = readFileSync(join("app", "api", "cron", "retention", "route.ts"), "utf8");
    expect(route).toMatch(/dryRun: forcedDry \|\| !enforcing\(\)/);
    // Code only: the route's comment explains why the header is not
    // trusted, and has to be able to name it.
    const code = route.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    expect(code).not.toMatch(/x-vercel-cron/i);
  });
});
