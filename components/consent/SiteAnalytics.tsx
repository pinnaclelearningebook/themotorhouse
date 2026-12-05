"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

/**
 * Vercel Web Analytics: page views, counted without cookies or any
 * identifier stored on the device, so it sits outside the consent
 * banner (small fixes, 5 December 2026). The script is served from our
 * own origin, which the Content-Security-Policy already allows.
 *
 * The query string is dropped before anything is sent. /valuation can
 * carry the registration a seller typed on another page, and a
 * registration is not ours to put in an analytics dashboard.
 *
 * Rendered only while WEB_ANALYTICS_ENABLED is on and only in a Vercel
 * build: anywhere else the script path does not exist. Nothing on the
 * page depends on it.
 */
function withoutQuery(event: BeforeSendEvent): BeforeSendEvent {
  const url = new URL(event.url);
  url.search = "";
  return { ...event, url: url.toString() };
}

export function SiteAnalytics() {
  return <Analytics beforeSend={withoutQuery} />;
}
