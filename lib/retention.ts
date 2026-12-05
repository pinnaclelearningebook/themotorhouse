import "server-only";
import { db } from "@/lib/db";
import { RETENTION } from "@/config/retention";
import { deletePhoto } from "@/lib/adapters/blob";

/**
 * The retention job, as the cron route and the tests call it.
 *
 * The decisions and the database changes happen in one Postgres
 * function, `retention_apply` (supabase/migrations/20261204090000), so
 * a run either applies completely or not at all and the rules are
 * tested against the real migration in PGlite. What Postgres cannot do
 * is delete a file from Vercel Blob, so the function hands back the
 * photo URLs it found and this deletes them — files first, rows after,
 * so a failed delete leaves a row pointing at the file rather than a
 * file nothing points at. A bought car past its six years is deleted
 * only once its photos are gone, so its record goes on the run after
 * its files do.
 *
 * **Dry run unless told otherwise.** `RETENTION_ENFORCE=true` in the
 * environment is the only thing that makes a scheduled run delete
 * anything; without it every run reports what it would do and writes
 * its audit row. Deleting personal data is not undoable, so the default
 * is the reversible choice and switching it on is a decision someone
 * makes once, on purpose.
 */
export interface RetentionSummary {
  dry_run: boolean;
  run_at: string;
  cutoffs: { unsold: string; sold: string; transcripts: string };
  unsold_leads: number;
  sold_leads: number;
  sold_leads_deleted: number;
  sold_leads_awaiting_photos: number;
  transcripts: number;
  photos: number;
  photos_deleted?: number;
  photos_failed?: number;
  /**
   * On a dry run, the files a real run would delete, as store pathnames
   * (no host, so nothing here opens a file). Empty on a real run.
   */
  photos_would_delete?: string[];
}

export function enforcing(): boolean {
  return process.env.RETENTION_ENFORCE === "true";
}

export async function runRetention({
  dryRun,
}: {
  dryRun: boolean;
}): Promise<RetentionSummary> {
  const { data, error } = await db().rpc("retention_apply", {
    dry_run: dryRun,
    unsold_months: RETENTION.unsoldMonths,
    sold_years: RETENTION.soldYears,
    transcript_days: RETENTION.transcriptDays,
  });
  if (error) throw new Error(`retention_apply failed: ${error.message}`);

  const { photo_urls: urls = [], ...summary } = data as RetentionSummary & {
    photo_urls?: string[];
  };
  if (dryRun) {
    return {
      ...summary,
      photos_would_delete: urls.map((url) => decodeURIComponent(new URL(url).pathname.slice(1))),
    };
  }
  if (urls.length === 0) return summary;

  let deleted = 0;
  let failed = 0;
  for (const url of urls) {
    try {
      await deletePhoto(url);
      await db().from("photos").delete().eq("blob_url", url);
      deleted += 1;
    } catch (cause) {
      failed += 1;
      console.error("[retention] could not delete a photo", cause);
    }
  }
  return { ...summary, photos_deleted: deleted, photos_failed: failed };
}
