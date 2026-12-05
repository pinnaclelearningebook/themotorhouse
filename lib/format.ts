/**
 * DVLA and DVSA return vehicle text in capitals ("LAND ROVER",
 * "SANTORINI BLACK"). Rendering that as-is shouts, which breaks the
 * sentence-case rule in CLAUDE.md section 4 and makes the site read like
 * a database dump rather than a person describing a car.
 */
const KEEP_UPPER = new Set([
  "BMW", "SUV", "AMG", "TDI", "GTI", "4X4", "GT",
  // Trim and spec acronyms. These turn up in derivative strings far more
  // than in make or model, so they only started mattering once
  // comparables began recording derivatives ("110 D300 X-DYNAMIC HSE").
  // Alphanumeric codes like D300 and P400 already survive capitalise().
  "HSE", "SE", "SVR", "HST", "RS", "ST", "VXR", "XS", "XSE",
  "TDV6", "SDV6", "SD4", "TD4", "TD5", "HDI", "CDI", "GTD",
  // Mercedes
  "GLE", "GLC", "GLA", "GLB", "GLS", "CLA", "CLS", "SLK",
  // Lexus
  "RX", "NX", "UX", "LX", "GX", "ES", "IS", "LS", "LC", "RC", "CT",
]);

function capitalise(word: string): string {
  if (KEEP_UPPER.has(word.toUpperCase())) return word.toUpperCase();
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export function titleCaseVehicle(value: string): string {
  return value
    .split(/\s+/)
    // Hyphenated makes are common ("MERCEDES-BENZ", "ROLLS-ROYCE") and
    // each part needs capitalising, not just the first.
    .map((word) => word.split("-").map(capitalise).join("-"))
    .join(" ");
}


/**
 * Whole pounds, the way the dashboard writes them.
 *
 * A minus sign (U+2212), not a hyphen: a negative margin is read at
 * a glance in a column of figures and a hyphen is too easy to lose.
 */
export function money(amount: number): string {
  const sign = amount < 0 ? "\u2212" : "";
  return `${sign}\u00a3${Math.abs(amount).toLocaleString("en-GB")}`;
}

/**
 * An ISO date the way a UK reader writes it: "4 December 2026".
 *
 * Read as a calendar date, not an instant. `new Date("2026-12-04")` is
 * midnight UTC, and formatting that in any zone west of Greenwich
 * prints the 3rd; pinning the zone to UTC keeps the day the file says.
 */
export function ukDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}
