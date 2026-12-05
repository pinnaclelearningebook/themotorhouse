import "server-only";
import { del, issueSignedToken, presignUrl } from "@vercel/blob";
import { privateBlobHost } from "@/config/security";

/**
 * Vercel Blob. Seller photos are uploaded client-direct with a signed
 * token, so image bytes never pass through a server function.
 *
 * **Private store** (owner's decision, 5 December 2026). A photo has no
 * public URL. The dashboard shows it through a presigned URL that
 * expires after `SIGNED_PHOTO_MINUTES`, minted per page view for the
 * one file it names; no seller-facing page ever displays a stored photo.
 *
 * **One credential, passed explicitly.** Every call here hands the SDK
 * `BLOB_READ_WRITE_TOKEN` as its `token`. Left to itself, the SDK prefers
 * Vercel's OIDC token plus `BLOB_STORE_ID` whenever both exist, and
 * `BLOB_STORE_ID` is one record shared by Production and Preview that
 * names the production store. Without the explicit token, a preview
 * would sign uploads for the staging store and delete from production.
 * Production has its store; Preview and Development have
 * `the-motor-house-uploads-staging` (ARCHITECTURE.md section 9).
 *
 * Without BLOB_READ_WRITE_TOKEN the upload is refused loudly rather than
 * silently accepting photos nobody will ever see — the same posture as
 * the submissions store and the email sender.
 */
export const SIGNED_PHOTO_MINUTES = 15;

export function isBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export function blobToken(): string {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) throw new Error("BLOB_READ_WRITE_TOKEN is not set");
  return token;
}

/** True only for a file in this environment's own store. */
export function isOwnPhotoUrl(url: string): boolean {
  const host = privateBlobHost(process.env.BLOB_READ_WRITE_TOKEN);
  try {
    const parsed = new URL(url);
    return host !== null && parsed.protocol === "https:" && parsed.hostname === host;
  } catch {
    return false;
  }
}

function pathnameOf(url: string): string {
  return decodeURIComponent(new URL(url).pathname.replace(/^\//, ""));
}

/**
 * A URL that shows one private photo until it expires. Scoped to that
 * file's pathname and to reading it, so a leaked link opens nothing
 * else and stops working on its own.
 */
export async function signedPhotoUrl(
  url: string,
  minutes: number = SIGNED_PHOTO_MINUTES,
): Promise<string> {
  const pathname = pathnameOf(url);
  const validUntil = Date.now() + minutes * 60_000;
  const signed = await issueSignedToken({
    token: blobToken(),
    pathname,
    operations: ["get"],
    validUntil,
  });
  const { presignedUrl } = await presignUrl(signed, {
    operation: "get",
    pathname,
    access: "private",
    validUntil,
  });
  return presignedUrl;
}

export async function deletePhoto(url: string): Promise<void> {
  await del(url, { token: blobToken() });
}

export function logBlobUnconfigured(context: string): void {
  console.error(
    [
      "",
      "==============================================================",
      "  PHOTO UPLOAD UNAVAILABLE — BLOB_READ_WRITE_TOKEN MISSING",
      `  ${context} was refused. No photo was stored.`,
      "  Set BLOB_READ_WRITE_TOKEN. See PENDING-INFO.md.",
      "==============================================================",
      "",
    ].join("\n"),
  );
}
