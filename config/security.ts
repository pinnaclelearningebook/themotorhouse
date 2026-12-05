/**
 * The security headers, and the Content-Security-Policy in particular.
 *
 * Small fixes and polish, 5 December 2026. The policy allows exactly
 * what the site loads today and nothing else, so a new third party has
 * to be added here on purpose rather than arriving unnoticed.
 *
 * **Why scripts allow 'unsafe-inline'.** Next.js streams each page's
 * data as small inline scripts. A nonce would remove the need, but a
 * nonce has to be minted per request, which makes every page dynamic:
 * the static generation and the CDN caching that keep the model pages
 * at 1.4s LCP would go. Next's own guide gives "without nonces" as the
 * pattern for statically generated sites, and that is this one. Every
 * other directive is as narrow as the site allows.
 *
 * **The voice assistant** needs two things nothing else does: the
 * microphone, and AudioWorklet modules that the ElevenLabs client
 * loads from `blob:` URLs, which CSP governs through `script-src`. Maya
 * appears only on /valuation (in preview, for a signed-in admin) and in
 * the voice test on /admin/review, so those paths get the wider policy
 * and every other page keeps the microphone off and `blob:` out of
 * `script-src`.
 *
 * **Seller photos** are private. The uploader talks only to the Blob
 * API, and only the dashboard may load an image from the store's
 * private host.
 */

/**
 * Image hosts for vehicle photographs from a lookup provider. Empty
 * until Car Analytics (or another provider) is connected; add its image
 * host here and every page's `img-src` follows.
 */
export const VEHICLE_IMAGE_HOSTS: string[] = [];

/**
 * Vercel Blob: client uploads go to the API.
 *
 * The trailing slash matters. The client posts to `/api/blob/?pathname=…`,
 * and a CSP path without a trailing slash matches that one exact path
 * and nothing under it. The first version left the slash off, and the
 * full form run on staging showed every photo upload refused.
 */
const BLOB_API = "https://vercel.com/api/blob/";

/**
 * The private host of the store a Blob read-write token belongs to,
 * e.g. `abc123.private.blob.vercel-storage.com`; null for anything else.
 * Photos are private (5 December 2026): the dashboard shows them through
 * presigned URLs on this host, so `/admin` allows exactly this one host
 * in `img-src`, and no public page allows any Blob host at all. Each
 * environment has its own store, so the host is read from that
 * environment's token at build time.
 */
export function privateBlobHost(token: string | undefined): string | null {
  const storeId = token?.match(/^vercel_blob_rw_([A-Za-z0-9]+)_/)?.[1];
  return storeId ? `${storeId.toLowerCase()}.private.blob.vercel-storage.com` : null;
}

const ELEVENLABS = [
  "https://api.elevenlabs.io",
  "wss://api.elevenlabs.io",
  "https://livekit.rtc.elevenlabs.io",
  "wss://livekit.rtc.elevenlabs.io",
];

/**
 * Vercel's comments toolbar, injected on preview deployments only. It
 * is never present in production, so production never allows it.
 */
const VERCEL_TOOLBAR = {
  script: ["https://vercel.live"],
  connect: ["https://vercel.live", "wss://ws-us3.pusher.com"],
  img: ["https://vercel.live", "https://vercel.com"],
  font: ["https://vercel.live", "https://assets.vercel.com"],
  frame: ["https://vercel.live"],
};

export interface PolicyOptions {
  /** A Vercel preview deployment, where the toolbar is injected. */
  preview: boolean;
  /** `next dev`, which needs eval for fast refresh and a websocket for HMR. */
  dev: boolean;
  /** The paths where the voice assistant can run. */
  voice: boolean;
  /** The dashboard, which shows private seller photos from this host. */
  photoHost?: string | null;
}

export function contentSecurityPolicy({ preview, dev, voice, photoHost }: PolicyOptions): string {
  const script = ["'self'", "'unsafe-inline'"];
  if (dev) script.push("'unsafe-eval'");
  if (voice) script.push("blob:");
  if (preview) script.push(...VERCEL_TOOLBAR.script);

  const connect = ["'self'", BLOB_API];
  if (voice) connect.push(...ELEVENLABS);
  if (preview) connect.push(...VERCEL_TOOLBAR.connect);
  if (dev) connect.push("ws:");

  const img = ["'self'", "data:", "blob:", ...VEHICLE_IMAGE_HOSTS];
  if (photoHost) img.push(`https://${photoHost}`);
  if (preview) img.push(...VERCEL_TOOLBAR.img);

  const font = ["'self'"];
  if (preview) font.push(...VERCEL_TOOLBAR.font);

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": script,
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": img,
    "font-src": font,
    "connect-src": connect,
    "media-src": ["'self'", "blob:"],
    "worker-src": ["'self'", "blob:"],
    "frame-src": preview ? VERCEL_TOOLBAR.frame : ["'none'"],
    "frame-ancestors": ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "manifest-src": ["'self'"],
  };
  const policy = Object.entries(directives).map(([name, values]) => `${name} ${values.join(" ")}`);
  if (!dev) policy.push("upgrade-insecure-requests");
  return policy.join("; ");
}

export function permissionsPolicy({ voice }: { voice: boolean }): string {
  return [
    "camera=()",
    voice ? "microphone=(self)" : "microphone=()",
    "geolocation=()",
    "payment=()",
    "usb=()",
    "browsing-topics=()",
  ].join(", ");
}

/** Every header, for one kind of path. */
export function securityHeaders(options: PolicyOptions): { key: string; value: string }[] {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(options) },
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: permissionsPolicy(options) },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ];
}

/**
 * Which paths get which policy, in order: when two rules set the same
 * header on one path, Next applies the later one, so the general rule
 * comes first and each wider one after it. Maya speaks on /valuation
 * and /admin/review; the dashboard shows private photos.
 */
export function headerRules(
  base: Pick<PolicyOptions, "preview" | "dev">,
  photoHost: string | null,
): { source: string; headers: { key: string; value: string }[] }[] {
  return [
    { source: "/:path*", headers: securityHeaders({ ...base, voice: false }) },
    { source: "/admin/:path*", headers: securityHeaders({ ...base, voice: false, photoHost }) },
    { source: "/valuation", headers: securityHeaders({ ...base, voice: true }) },
    { source: "/admin/review", headers: securityHeaders({ ...base, voice: true, photoHost }) },
  ];
}
