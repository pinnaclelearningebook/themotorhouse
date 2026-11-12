/**
 * How long we keep what. Supplied by Alex, 12 November 2026.
 *
 * Read by the privacy policy and by the scheduled deletion job
 * (lib/retention.ts), so the page and the job cannot disagree about a
 * number. test/retention.test.ts asserts both read from here.
 */
export const RETENTION = {
  /** Cars we bought: HMRC record-keeping. */
  soldYears: 6,
  /** Enquiries that never became a purchase: personal details only. */
  unsoldMonths: 12,
  /** Call and voice recordings, and voice-conversation transcripts. */
  recordingDays: 90,
} as const;
