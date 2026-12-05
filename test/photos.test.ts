import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MAX_PHOTO_BYTES, MAX_PHOTOS, MAX_SOURCE_BYTES, photoContentType } from "@/config/photos";

/**
 * Seller photos (Step 7b, 5 December 2026): private files, uploaded
 * client-direct, shown only in the dashboard through short-lived signed
 * links, and never in the way of a seller sending the form.
 */

const read = (path: string) => readFileSync(path, "utf8");

describe("which files the uploader takes", () => {
  it("accepts JPG, PNG, HEIC and WebP, by type or by extension", () => {
    expect(photoContentType({ type: "image/jpeg", name: "a.jpg" })).toBe("image/jpeg");
    expect(photoContentType({ type: "image/png", name: "a.png" })).toBe("image/png");
    expect(photoContentType({ type: "image/webp", name: "a.webp" })).toBe("image/webp");
    expect(photoContentType({ type: "image/heic", name: "a.heic" })).toBe("image/heic");
    // Desktop Chrome hands over HEIC with no type at all.
    expect(photoContentType({ type: "", name: "IMG_0001.HEIC" })).toBe("image/heic");
  });

  it("refuses anything else", () => {
    expect(photoContentType({ type: "application/pdf", name: "a.pdf" })).toBeNull();
    expect(photoContentType({ type: "image/gif", name: "a.gif" })).toBeNull();
    expect(photoContentType({ type: "", name: "notes.txt" })).toBeNull();
    expect(photoContentType({ type: "image/svg+xml", name: "a.svg" })).toBeNull();
  });

  it("keeps the published limits", () => {
    expect(MAX_PHOTOS).toBe(12);
    expect(MAX_PHOTO_BYTES).toBe(10 * 1024 * 1024);
    expect(MAX_SOURCE_BYTES).toBeGreaterThan(MAX_PHOTO_BYTES);
  });
});

describe("private storage", () => {
  it("uploads as private, and never as public", () => {
    const uploader = read("components/forms/PhotoUpload.tsx");
    expect(uploader).toMatch(/access: "private"/);
    expect(uploader).not.toMatch(/access: "public"/);
  });

  it("passes the environment's own token on every server-side Blob call", () => {
    // The SDK otherwise prefers OIDC plus BLOB_STORE_ID, which on Preview names the production store.
    expect(read("app/api/photos/sign/route.ts")).toMatch(/token: blobToken\(\)/);
    const adapter = read("lib/adapters/blob.ts");
    expect(adapter).toMatch(/del\(url, \{ token: blobToken\(\) \}\)/);
    expect(adapter).toMatch(/issueSignedToken\(\{\s*token: blobToken\(\)/);
    expect(read("lib/retention.ts")).not.toMatch(/from "@vercel\/blob"/);
  });

  it("shows photos in the dashboard only through signed links", () => {
    const page = read("app/admin/(workspace)/leads/[id]/page.tsx");
    expect(page).toMatch(/signedPhotoUrl\(url\)/);
    expect(page).not.toMatch(/src=\{photo\.blob_url/);
    expect(page).not.toMatch(/href=\{photo\.blob_url/);
  });

  it("never reads a stored photo on a seller-facing page", () => {
    for (const file of ["app/(site)/valuation/page.tsx", "app/(site)/valuation/thank-you/page.tsx", "components/forms/StepCar.tsx", "components/forms/PhotoUpload.tsx"]) {
      expect(read(file), file).not.toMatch(/from\("photos"\)|blob_url|signedPhotoUrl/);
    }
  });

  it("attaches photos only to the enquiry this browser started, from this store", () => {
    const route = read("app/api/photos/complete/route.ts");
    expect(route).toMatch(/ownsLead\(parsed\.leadId\)/);
    expect(route).toMatch(/isOwnPhotoUrl\(photo\.url\)/);
  });

  it("never blocks the form on a failed upload", () => {
    const form = read("components/forms/ValuationFormV2.tsx");
    expect(form).toMatch(/A failed photo attach must not cost the\s*\n?\s*\/\/ seller their submission/);
    expect(read("components/forms/PhotoUpload.tsx")).toMatch(/you can still send the form/);
  });
});
