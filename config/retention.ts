/**
 * How long we keep what. Supplied by Alex, 12 November 2026; the
 * sold-car and transcript rules settled 4 December 2026.
 *
 * Read by the privacy policy and by the scheduled deletion job
 * (lib/retention.ts), so the page and the job cannot disagree about a
 * number. test/retention.test.ts asserts both read from here.
 */
export const RETENTION = {
  /** Cars we bought: HMRC record-keeping, then the record is deleted. */
  soldYears: 6,
  /**
   * Enquiries that never became a purchase: personal details only,
   * counted from the last activity on the lead.
   */
  unsoldMonths: 12,
  /** Call and voice recordings, and every transcript, voice or text. */
  transcriptDays: 90,
} as const;
