import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { enforcing, runRetention } from "@/lib/retention";

/**
 * Daily retention run. See lib/retention.ts for what it does and why it
 * is a dry run unless RETENTION_ENFORCE=true.
 *
 * Authorised by CRON_SECRET only. Vercel sends it as a bearer token on
 * every scheduled invocation when the variable is set, so there is no
 * need to trust a request header anyone can add — unlike the older
 * enrichment route, which also accepts `x-vercel-cron` (flagged in
 * CONTENT-PLAN.md for the small-fixes session).
 *
 * `?dry_run=1` forces a dry run even when enforcing, so the job can be
 * checked by hand on production without deleting anything.
 */
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorised(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(request: Request): Promise<NextResponse> {
  if (!authorised(request)) {
    return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "No database." }, { status: 503 });
  }
  const forcedDry = new URL(request.url).searchParams.get("dry_run") === "1";
  try {
    const summary = await runRetention({ dryRun: forcedDry || !enforcing() });
    return NextResponse.json(summary);
  } catch (error) {
    console.error("[retention] run failed", error);
    return NextResponse.json({ error: "Retention run failed." }, { status: 500 });
  }
}
