import { describe, expect, it } from "vitest";
import {
  VOICE_PATHS,
  contentSecurityPolicy,
  permissionsPolicy,
  securityHeaders,
} from "@/config/security";
import nextConfig from "../next.config";

/**
 * The security headers (small fixes, 5 December 2026). The policy is
 * meant to allow exactly what the site loads; these tests hold the
 * edges of that: production never trusts the preview toolbar, the
 * microphone and blob scripts exist only where the voice assistant can
 * run, and nothing ever frames the site.
 */

const production = { preview: false, dev: false, voice: false };
const directive = (policy: string, name: string) =>
  policy
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name} `)) ?? "";

describe("the header set", () => {
  const headers = Object.fromEntries(securityHeaders(production).map(({ key, value }) => [key, value]));

  it("carries every header the audit asked for", () => {
    expect(headers["Strict-Transport-Security"]).toMatch(/max-age=(\d+); includeSubDomains/);
    expect(Number(/max-age=(\d+)/.exec(headers["Strict-Transport-Security"])?.[1])).toBeGreaterThanOrEqual(31536000);
    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
    expect(headers["X-Frame-Options"]).toBe("DENY");
    expect(headers["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["Permissions-Policy"]).toMatch(/camera=\(\)/);
    expect(headers["Permissions-Policy"]).toMatch(/microphone=\(\)/);
    expect(headers["Permissions-Policy"]).toMatch(/geolocation=\(\)/);
    expect(headers["Content-Security-Policy"]).toBeTruthy();
  });

  it("never lets another site frame a page", () => {
    expect(directive(headers["Content-Security-Policy"], "frame-ancestors")).toBe("frame-ancestors 'none'");
  });
});

describe("the content security policy", () => {
  it("keeps the preview toolbar out of production", () => {
    expect(contentSecurityPolicy(production)).not.toMatch(/vercel\.live|pusher/);
    expect(contentSecurityPolicy({ ...production, preview: true })).toMatch(/vercel\.live/);
  });

  it("never allows eval outside next dev", () => {
    expect(contentSecurityPolicy(production)).not.toMatch(/unsafe-eval/);
    expect(contentSecurityPolicy({ ...production, voice: true })).not.toMatch(/unsafe-eval/);
  });

  it("allows blob scripts and ElevenLabs only where the voice assistant runs", () => {
    const plain = contentSecurityPolicy(production);
    const voice = contentSecurityPolicy({ ...production, voice: true });
    expect(directive(plain, "script-src")).not.toMatch(/blob:/);
    expect(plain).not.toMatch(/elevenlabs/);
    expect(directive(voice, "script-src")).toMatch(/blob:/);
    expect(directive(voice, "connect-src")).toMatch(/wss:\/\/api\.elevenlabs\.io/);
  });

  it("lets the photo uploader reach the Blob API, which it calls with a trailing slash", () => {
    // A CSP path without a trailing slash matches only that exact path.
    expect(directive(contentSecurityPolicy(production), "connect-src")).toMatch(/https:\/\/vercel\.com\/api\/blob\/(?:\s|$)/);
  });

  it("names no wildcard source and no plain http", () => {
    const policy = contentSecurityPolicy({ preview: true, dev: false, voice: true });
    expect(policy).not.toMatch(/(?:^|\s)\*(?:\s|;|$)/);
    expect(policy).not.toMatch(/http:/);
    expect(policy).toMatch(/upgrade-insecure-requests/);
  });

  it("blocks plugins and stray base URLs", () => {
    const policy = contentSecurityPolicy(production);
    expect(directive(policy, "object-src")).toBe("object-src 'none'");
    expect(directive(policy, "base-uri")).toBe("base-uri 'self'");
    expect(directive(policy, "form-action")).toBe("form-action 'self'");
  });
});

describe("the permissions policy", () => {
  it("turns the microphone on only for the voice paths", () => {
    expect(permissionsPolicy({ voice: false })).toMatch(/microphone=\(\)/);
    expect(permissionsPolicy({ voice: true })).toMatch(/microphone=\(self\)/);
    expect(permissionsPolicy({ voice: true })).toMatch(/camera=\(\)/);
  });
});

describe("next.config", () => {
  it("sends the general headers everywhere and the voice set last, so it wins", async () => {
    const rules = await nextConfig.headers!();
    expect(rules[0].source).toBe("/:path*");
    expect(rules.slice(1).map((rule) => rule.source)).toEqual(VOICE_PATHS);
    const voice = rules[1].headers.find(({ key }) => key === "Permissions-Policy");
    expect(voice?.value).toMatch(/microphone=\(self\)/);
  });
});
