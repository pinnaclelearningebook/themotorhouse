import "server-only";

/**
 * The vehicle history check — the "HPI check".
 *
 * Owner's decision, 19 November 2026: an admin-only "Run history check"
 * button on accepted leads. Never automatic, never on a public page,
 * paid per run. The provider is not confirmed (likely Car Analytics'
 * trade service), so the adapter is a seam with two sides:
 *
 *   mock          deterministic results for tests and previews. Refused
 *                 on a production build, so a made-up history can never
 *                 sit on a real lead.
 *   caranalytics  selected but not wired: it says so instead of
 *                 returning something plausible. Wired in the Car
 *                 Analytics session, when there is a key and documented
 *                 API to wire it against.
 *
 * Off unless PROVENANCE_PROVIDER and PROVENANCE_API_KEY are both set.
 */
export interface ProvenanceResult {
  financeOutstanding: boolean | null;
  writeOffCategory: string | null;
  stolen: boolean | null;
  mileageAnomaly: boolean | null;
  plateChanges: number | null;
  keepers: number | null;
  raw: unknown;
  costPence: number;
}

const PROVIDERS = ["mock", "caranalytics"] as const;
type Provider = (typeof PROVIDERS)[number];

function provider(): Provider | null {
  const name = process.env.PROVENANCE_PROVIDER;
  return (PROVIDERS as readonly string[]).includes(name ?? "") ? (name as Provider) : null;
}

export function historyCheckProvider(): string | null {
  return provider();
}

/** Why the button is disabled, in words, or null when it may run. */
export function historyCheckUnavailableReason(): string | null {
  const name = provider();
  if (!name || !process.env.PROVENANCE_API_KEY) {
    return "No history check provider is set up yet. It switches on when PROVENANCE_PROVIDER and PROVENANCE_API_KEY are set.";
  }
  if (name === "mock" && process.env.VERCEL_ENV === "production") {
    return "The mock history check cannot run on the live site.";
  }
  if (name === "caranalytics") {
    return "Car Analytics is selected but not wired up yet. It is connected in the Car Analytics session.";
  }
  return null;
}

/**
 * A fixed, obviously fake result, keyed on the registration so a test
 * can ask for a clean car or a flagged one. Never claims to be real:
 * `raw.mock` is true and the cost is zero.
 */
function mockResult(reg: string): ProvenanceResult {
  const flagged = /X$/i.test(reg.replace(/\s+/g, ""));
  return {
    financeOutstanding: flagged,
    writeOffCategory: flagged ? "N" : null,
    stolen: false,
    mileageAnomaly: false,
    plateChanges: flagged ? 1 : 0,
    keepers: 2,
    raw: { mock: true, reg },
    costPence: 0,
  };
}

export async function runProvenance(reg: string): Promise<ProvenanceResult> {
  const reason = historyCheckUnavailableReason();
  if (reason) throw new Error(reason);
  // Only `mock` reaches here today; anything else returned a reason.
  return mockResult(reg);
}
