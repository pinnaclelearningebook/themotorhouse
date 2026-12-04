import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  historyCheckProvider,
  historyCheckUnavailableReason,
  runProvenance,
} from "@/lib/adapters/provenance";

/**
 * The vehicle history check (owner's decision, 19 November 2026): an
 * admin-only button on accepted leads, never automatic, off until its
 * provider key is set, mocked in tests.
 */
afterEach(() => vi.unstubAllEnvs());

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if ([".ts", ".tsx"].includes(extname(full))) out.push(full);
  }
  return out;
}

describe("the history check adapter", () => {
  it("is off until a provider and key are both set", () => {
    vi.stubEnv("PROVENANCE_PROVIDER", "");
    vi.stubEnv("PROVENANCE_API_KEY", "");
    expect(historyCheckUnavailableReason()).toMatch(/No history check provider/);
    vi.stubEnv("PROVENANCE_PROVIDER", "mock");
    expect(historyCheckUnavailableReason()).toMatch(/No history check provider/);
  });

  it("runs the mock in tests and previews, with obviously fake results", async () => {
    vi.stubEnv("PROVENANCE_PROVIDER", "mock");
    vi.stubEnv("PROVENANCE_API_KEY", "test");
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(historyCheckUnavailableReason()).toBeNull();
    expect(historyCheckProvider()).toBe("mock");
    const clean = await runProvenance("AB12 CDE");
    expect(clean.writeOffCategory).toBeNull();
    expect(clean.financeOutstanding).toBe(false);
    expect(clean.costPence).toBe(0);
    expect(clean.raw).toMatchObject({ mock: true });
    const flagged = await runProvenance("AB12CDX");
    expect(flagged.writeOffCategory).toBe("N");
    expect(flagged.financeOutstanding).toBe(true);
  });

  it("refuses the mock on a production build", async () => {
    vi.stubEnv("PROVENANCE_PROVIDER", "mock");
    vi.stubEnv("PROVENANCE_API_KEY", "test");
    vi.stubEnv("VERCEL_ENV", "production");
    expect(historyCheckUnavailableReason()).toMatch(/cannot run on the live site/);
    await expect(runProvenance("AB12CDE")).rejects.toThrow(/live site/);
  });

  it("says Car Analytics is not wired rather than pretending", async () => {
    vi.stubEnv("PROVENANCE_PROVIDER", "caranalytics");
    vi.stubEnv("PROVENANCE_API_KEY", "real-looking-key");
    expect(historyCheckUnavailableReason()).toMatch(/not wired up yet/);
    await expect(runProvenance("AB12CDE")).rejects.toThrow();
  });
});

describe("the history check action", () => {
  const action = read("app/admin/(workspace)/leads/[id]/actions.ts");
  const body = action.slice(action.indexOf("export async function runHistoryCheck"));

  it("requires a signed-in admin", () => {
    expect(body).toMatch(/await actor\(\)/);
  });

  it("runs only on accepted leads", () => {
    expect(body).toMatch(/lead\.status !== "accepted"/);
  });

  it("records the run and who made it", () => {
    expect(body).toMatch(/from\("provenance_checks"\)\.insert/);
    expect(body).toMatch(/run_by: email/);
    expect(body).toMatch(/action: "history\.check"/);
  });
});

describe("nothing runs the check automatically", () => {
  it("is called from the admin action and nowhere else", () => {
    const files = [...walk("app"), ...walk("lib"), ...walk("components")];
    const callers = files.filter((f) => /runProvenance\(/.test(read(f)) && !f.endsWith("provenance.ts"));
    expect(callers).toEqual([join("app", "admin", "(workspace)", "leads", "[id]", "actions.ts")]);
    const triggers = files.filter((f) => /runHistoryCheck/.test(read(f)));
    for (const file of triggers) {
      expect(file, `${file} reaches the history check`).toMatch(/^app\/admin\/|^components\/admin\//);
    }
  });

  it("sits behind a confirm dialog", () => {
    expect(read("components/admin/HistoryCheckButton.tsx")).toMatch(/<ConfirmButton/);
  });
});
