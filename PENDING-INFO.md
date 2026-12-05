# PENDING-INFO.md

Everything the build needs that isn't known yet. Each item appears in the codebase as an `AWAITING_RESPONSE` marker, an `<AwaitingInfo />` component, or an absent environment variable. Delete a line here when the value lands.

**Restructured 5 October 2026 for CLAUDE.md v2.** Grouped by the phase that needs it (CLAUDE.md section 13), so nothing is chased earlier than it has to be. Within each phase, launch blockers come first.

Phases: **A** ship what exists · **B** live vehicle data + storage · **C** form v2, enrichment, dashboard · **D** Maya · **E** compounding.

---

## Phase A — before the site goes public

These block a public launch regardless of what gets built afterwards.

### Business identity

- [ ] **Swap the temporary business Gmail for a Google Workspace address** — `themotorhouse.uk@gmail.com` is in `OPERATOR_EMAILS` and `ADMIN_ALLOWLIST` as a placeholder. At launch it becomes a Workspace address on the real domain. Changing it means updating both variables in all three Vercel environments and re-running `npm run sync-admins`, because the allow-list and the `admin_users` table must agree.

- [ ] **Domain name**
- [ ] **Business phone number** — the one sellers will actually call
- [x] ~~Business email address~~ — hello@selltothemotorhouse.co.uk; privacy requests to privacy@selltothemotorhouse.co.uk (12 November 2026, Batch B). In `config/site.ts` CONTACT.
- [x] ~~Registered company name~~ — GB Vehicle Exports (CYP) Ltd, trading as The Motor House; checked against Companies House (12 November 2026, Batch B). Approved 19 November 2026 (`COMPANY_IDENTITY_CONFIRMED = true`); goes to production with Batch B.
- [x] ~~Company registration number~~ — 17571894, England and Wales (12 November 2026, Batch B). Approved with the name on 19 November.
- [x] ~~Registered office address~~ — 128 City Road, London EC1V 2NX (12 November 2026, Batch B). A registered office, not a trading address — kept off the AutoDealer schema node for that reason.
- [x] ~~VAT number~~ — not VAT registered, so nothing to show (12 November 2026, Batch B).
- [ ] **Trading address** — where cars are handled, if different from registered office
- [ ] **ICO data protection registration number** — likely required as a data controller

### Legal sign-off

- [ ] **Solicitor review of the privacy policy, the terms of service, and the outstanding-finance blog post** — all three are drafted and all three make procedural claims. CLAUDE.md v2 section 16 adds the blog post to this list.
  - **No solicitor has reviewed the rewritten privacy policy, terms of service or cookie policy** (12 November 2026, Batch B). They were rewritten in plain English from Alex's facts and from what the code actually does. Open legal questions are listed in CONTENT-PLAN.md under [NEEDS ALEX]; the biggest is the transfer safeguard for providers outside the UK, which the privacy page states as a location only.
- [x] ~~Data retention period~~ — bought cars (status collected, listed, shipped or sold) kept 6 years for HMRC, then deleted; unsold enquiries lose personal details 12 months after their last activity, keeping the postcode area as letters only; every transcript, voice or text, and call recordings 90 days (12 November 2026; rules settled 4 December 2026). Enforced by `app/api/cron/retention`.
- [ ] **Switch retention enforcement on at launch** — the job runs daily in production as a dry run: it logs what it would delete to `audit_log` and deletes nothing. Owner's instruction (4 December 2026): it stays that way until he says "switch on" at launch. Then: `vercel env add RETENTION_ENFORCE production` with the value `true`, and a redeploy.
- [ ] **Add the AI providers to the privacy and cookie policies before Maya goes live** — Anthropic and ElevenLabs (processors, US-based, covered by the same IDTA statement), the assistant's storage and its cookies. Left off while Maya is off (owner's decision, 4 December 2026). `AGENT_LAUNCHER_PUBLIC` must not be flipped until this is done.

### Deployment

- [ ] **Vercel project connected** to the GitHub repo, with existing env vars added
- [ ] **End-to-end submission tested from a phone** — the Phase A acceptance test
- [ ] **Operator alert destination** — `OPERATOR_EMAILS`. A WhatsApp or Telegram webhook can come later.

### Decisions that change what gets built

- [ ] **Content-depth decisions for Alex (5 December 2026)** — three left, listed in CONTENT-PLAN.md under "Step 4 — [NEEDS ALEX]": whether the Discovery is a target, what we ask for when the keeper is a company, and whether and how collection takes a non-runner. The site currently uses interim wording for the last two (`SPECIAL_CASES` in `config/site.ts`).

- [x] ~~Do we accept part-exchange, or purchase only?~~ — no part-exchange (12 November 2026, Batch B). Published in the FAQ.
- [x] ~~Do we buy non-runners and Category N/S cars?~~ — non-runners case by case; Category N yes, Category S no (12 November 2026, Batch B). Published in the FAQ.
- [x] ~~Is the two-hour response promise realistic seven days a week?~~ — qualified by opening hours everywhere: Mon–Fri 8am–8pm, Sat 9am–6pm, Sun and bank holidays 10am–4pm (12 November 2026, Batch B). `test/promises.test.ts` fails the build on an unqualified two-hour promise.
- [ ] **Photography: two images with a caveat.** All thirteen are AI-generated and logged in SOURCES.md. `guide-market.jpg` reads as a dealer forecourt and must never sit anywhere that could imply our premises. `cta-dusk.jpg` has a warm orange sky, which CLAUDE.md section 5 says to avoid; it sits under a scrim where it reads as dusk rather than as colour. Replace both first when real photography arrives. (`export-coast.jpg` was the third: replaced 12 October 2026 with an image of a car on the left-hand side of the road, which is what the page argues.)
- [ ] **Do we publish an indicative price range, or only firm offers by phone?** Recommendation remains firm offers only — it protects the no-deductions promise and keeps Maya's price refusal coherent.

---

## Phase B — live vehicle data and storage

### Keys and accounts

- [ ] **Supabase project** — URL, anon key, service role key. Postgres, Auth and RLS all come from this one project.
- [ ] **Vercel Blob store** — `BLOB_READ_WRITE_TOKEN`, for seller photos.
- [ ] **DVLA Vehicle Enquiry Service API key** — free, via the DVLA developer portal. Takes days. Enables reg → make, model, year, colour, fuel, MOT status.
- [ ] **DVSA MOT History API credentials** — free, but four values: client id, client secret, API key and scope. OAuth2 client-credentials. Takes days. Enables mileage history and advisory data.

Both government APIs are applied for separately and neither is instant. Apply before Session 1 or Phase B stalls on paperwork.

**Still outstanding as of 12 October 2026, and this is the single biggest gap on the live site.** All seven variable names exist in `.env.local` with empty values — `DVLA_VES_API_KEY`, `DVSA_MOT_CLIENT_ID`, `DVSA_MOT_CLIENT_SECRET`, `DVSA_MOT_API_KEY`, `DVSA_MOT_SCOPE`, `DVSA_MOT_TOKEN_URL`, `DVSA_MOT_API_BASE` — so there is nothing to push to Vercel. Every seller on production currently sees "Vehicle lookup is not available. Enter the details yourself." The form still works, but the recognition moment in CLAUDE.md section 4 — the site showing it knows their car — never happens, and that is the lever the whole of step 1 is built on. Apply here:
  - DVLA VES: https://developer-portal.driver-vehicle-licensing.api.gov.uk/
  - DVSA MOT History: https://documentation.history.mot.api.gov.uk/

### Decisions

- [x] ~~Photo retention and deletion policy~~ — photos follow the enquiry's retention and are deleted from Blob by the retention job (12 November 2026, Batch B).
- [ ] **Switch all email to the verified domain sender when the domain is live.** Operator alerts currently go from Resend's own `onboarding@resend.dev` via `EMAIL_FROM_OPERATOR`, because Resend refuses to send from the unverified gmail address in `EMAIL_FROM`. That sender will only deliver to the Resend account holder, so `OPERATOR_EMAILS` has been narrowed from two addresses to one for the duration. **The seller auto-reply is still failing on every submission** — it has to go to the seller's own address, which the test sender will not do. When the domain is verified: set `EMAIL_FROM` to the verified sender in all three environments, delete `EMAIL_FROM_OPERATOR`, and restore the second operator address.

---

## Phase C — enrichment, decision engine and dashboard

### Keys and access

- [x] ~~Admin allow-list emails~~ — set 5 October 2026, two addresses, pushed to all three Vercel environments and reconciled into `admin_users` with `npm run sync-admins`.
- [ ] **Staging Supabase keys** — `STAGING_SUPABASE_URL`, `STAGING_SUPABASE_ANON_KEY` and `STAGING_SUPABASE_SERVICE_ROLE_KEY` in `.env.local`, from the **themotorhouse-staging** project. Everything that uses them is written and tested (ARCHITECTURE.md section 8a); nothing has been run against a staging project, because there is not one yet. They go *beside* the production pair, never instead of it — `scripts/lib/target.mjs` compares the two URLs and loses a rule if production's is missing. When they land: `node scripts/migrate.mjs --target staging`, then `bootstrap-staging`, `seed-staging`, `compare-schema`, then repoint Vercel's Preview and Development copies of `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`. Production's three are separate entries in Vercel and are not touched.
- [ ] **Inngest keys** — `INNGEST_EVENT_KEY` and `INNGEST_SIGNING_KEY`, only if Inngest wins the job-runner decision below.
- [x] ~~Supabase Auth Site URL and redirect allow-list~~ — set 11 October 2026 with `npm run configure-auth https://themotorhouse.vercel.app` and read back. Site URL is the production origin; the allow-list is exactly `https://themotorhouse.vercel.app/admin/auth/callback` and `http://localhost:3000/admin/auth/callback`, no preview wildcard. Needed `auth_config_read` and `auth_config_write` on `SUPABASE_ACCESS_TOKEN`, which are granted separately — `project_admin_write` is the permission the API names first and is not the one it wants.
- [ ] **The magic-link email cannot carry a sign-in code** — `PATCH /config/auth` is refused for any template field: *"Email template modification is not available for free tier projects using the default email provider."* So `{{ .Token }}` cannot be added, no code reaches the inbox, and the code box on `/admin/login` has nothing to accept. The magic link itself is fixed and works. Decided 11 October 2026: **no paid Supabase plan.** The route is a verified Resend domain plus `npm run configure-auth <url> --smtp sender@domain`, which lifts the restriction as a side effect. One purchase fixes the emailed code, the two-an-hour auth limit, and the seller auto-reply and operator alerts together. Domain being bought; this item closes when it is verified.
- [ ] **Restore code sign-in when Resend domain + SMTP are live** — `CODE_SIGN_IN_AVAILABLE` in `lib/admin/auth.ts` is `false`, which hides the code box and the paragraph about it on `/admin/login`. `verifyCode` and its allow-list guard are untouched and tested. Flip the constant in the same change that verifies a Resend domain and runs `npm run configure-auth https://themotorhouse.vercel.app --smtp sender@domain`: custom SMTP lifts Supabase's template restriction, the template is what puts `{{ .Token }}` in the email, and the email is the only missing piece. `test/admin-routing.test.ts` asserts the claim and the box move together so one cannot be restored without the other.
- [ ] **`analytics_logs_read` on `SUPABASE_ACCESS_TOKEN`** — not blocking, but it is the difference between diagnosing a failed auth email and guessing. Without it `GET /analytics/endpoints/logs.all` is refused and an auth email that Supabase accepted but the sender rejected looks exactly like an email that was never requested. Needed before custom SMTP is switched on.
- [ ] **A verified Resend sending domain, and the `EMAIL_FROM` that goes with it** — `EMAIL_FROM` in `.env.local` is `themotorhouse.uk@gmail.com`, and Resend will not send from a domain it has not verified; `gmail.com` can never be one, because nobody can add DNS records to it. The SMTP credentials themselves are good — `smtp.resend.com:465`, user `resend`, the API key as the password, authenticated and accepted a sender and recipient in a probe that stopped before `DATA`. So custom SMTP for auth email is one verified domain away, and `scripts/configure-auth.mjs --smtp sender@domain` is waiting for it. Two things to confirm: what `EMAIL_FROM` is set to in Vercel production (it is marked sensitive, so it cannot be read back from the CLI), and whether any domain is verified in the Resend account — the current `RESEND_API_KEY` is send-only and cannot list them, so a key with `domains:read` would answer it. This also decides whether the seller auto-reply and operator alerts are landing at all. Until then auth email uses Supabase's own sender, capped at two an hour.

### Decisions

- [x] ~~Inngest or Vercel cron~~ — decided 5 October 2026: Vercel cron plus an inline trigger. Recorded in ARCHITECTURE section 9.
- [ ] **Margin floors** — export default £3,500, domestic default £500. Confirm with Alex before they go into the settings seed.
- [ ] **Landed-cost defaults** — shipping, marine insurance, Cyprus clearance, Cyprus registration, Cyprus VAT handling. Every one is a settings row, editable later without a deploy, but the seed needs real starting numbers rather than invented ones.
- [ ] **Recon default and CRA contingency percentage** — same seed, same rule: no invented figures.
- [ ] **Days-to-sell table** — expected days to sell by model or segment. Drives the domestic channel test.
- [ ] **SLA hours** — the inbox marks a lead breached past this. Two hours matches the public promise; confirm it is the internal target too.
- [x] ~~Target models list~~ — Evoque and Velar added to the seed (12 November 2026, Batch B); production and staging change through /admin/settings.

---

## Phase D — Maya, the virtual employee

- [ ] **Maya's real name** — working name only, now a single value in `config/site.ts` as `AGENT.name`, with `agent/prompt.md` templated on `{{AGENT_NAME}}`. Changing it is a one-line edit, so the decision can wait until the prompt has been read.
- [ ] **ElevenLabs account** — `ELEVENLABS_API_KEY` and `ELEVENLABS_AGENT_ID`. Needed **before Session 6**, not Session 5: text mode runs through our own endpoint so the guards can see every turn, and ElevenLabs enters as voice transport calling that same endpoint as a custom LLM (verified against their custom-LLM docs, ARCHITECTURE section 9).
- [ ] **Voice choice** — which ElevenLabs voice. It is the first thing a seller hears, so it belongs with the brand decisions rather than the technical ones. Before Session 6.
- [ ] **`ANTHROPIC_API_KEY`** — the model behind Maya. Needed from step 3 of Session 5 onward, not for the prompt itself. The model name is a settings row (`agent_model`, default `claude-sonnet-5-5`) so it can change without a deploy.
- [ ] **Approval of `agent/prompt.md`** — you approve every line of what Maya is allowed to say, per SESSION-PROMPTS.md. Claude Code shows it before any integration code.
- [ ] **`ELEVENLABS_WEBHOOK_SECRET`** — created in the ElevenLabs dashboard, but not yet in `.env.local`; checked four times across two sessions and absent each time. Until it lands, `/api/agent/webhook` returns 503 and **no voice transcript is stored**, because an unsigned call is rejected rather than trusted. Put it in `.env.local` and Claude pushes it to all three Vercel environments.
- [ ] **Mic test** — the one part of voice nobody has exercised. Claude has no microphone and cannot drive a WebRTC session, so ElevenLabs' speech-to-text, its text-to-speech and the consent-to-microphone sequence are untested end to end. Run it from `/admin/review` → "Test Maya (voice)", or now from `/valuation` itself: signed in as an admin the widget appears after the car is confirmed, labelled "Admin preview", with "Talk instead" for voice. The public site is the better test of the two, because it is the thing a seller would actually use. Everything behind it — the endpoint, the guards, the notes, the logging — has been tested on production through the admin path.
- [ ] **Supabase CLI re-authentication** — `npx supabase db push` now fails with `AccessTokenRequiredError`, so `supabase/migrations/20261010000000_voice_transcript.sql` is written but **not applied**. The post-call webhook writes to `conversations.voice_transcript` and will fail until it is. Run `npx supabase login` (or set `SUPABASE_ACCESS_TOKEN`) then `npx supabase db push`.
- [x] ~~ElevenLabs post-call webhook~~ — created in the dashboard, pointed at `/api/agent/webhook`. Only its signing secret is outstanding, above.
- [ ] **Voice consent wording** — `components/agent/VoiceConsent.tsx` carries placeholder copy, marked on screen as "Draft wording, pending legal review". It must be replaced by the solicitor's text before launch, and the same wording added to the privacy and cookie policies.
- [ ] **Voice legal review** — AI disclosure wording, recording consent wording, and transcript retention. The privacy and cookies pages do not describe the assistant while she is off (see the item above, under Batch B); the consent panel copy in `components/agent/VoiceConsent.tsx` is marked on screen as draft. All of it goes to the same solicitor as the Phase A review, together, since the consent panel and the policy must say the same thing.

---

## Phase E — compounding

- [ ] **Provenance provider choice** — HPI or Experian AutoCheck. Then `PROVENANCE_PROVIDER` and `PROVENANCE_API_KEY`. Paid per check, run only from `/admin` by a human.
- [ ] **Valuation provider choice** — UK Vehicle Data or CheckCarDetails first, CAP HPI later per CLAUDE.md section 2. Then `VALUATION_PROVIDER` and `VALUATION_API_KEY`. This is also what unblocks the value-band `AwaitingInfo` slots in the blog.
- [ ] **Cyprus comparables** — real logged examples of what target models ask and sell for in Cyprus. The comparables logger collects them; it needs a first batch from Alex to be useful.
- [ ] **Catchment cities** — the 12 largest towns we collect from, for local landing pages. Only build these once the trading address is confirmed, and never with placeholder content.

---

## Credibility — not phase-bound, but the site feels thin without them

- [ ] **Logo** — wordmark at minimum, SVG
- [ ] **Favicon / app icons**
- [ ] **Real names and photographs** of the people behind the business, for `/about`
- [ ] **Short founder bio** — 60–100 words, why this business exists
- [x] ~~Collection area~~ — free, mainland Great Britain only; not Northern Ireland, the Scottish Highlands or the islands; we aim to collect within 48 hours of acceptance — an aim, never a promise (12 November 2026; wording settled 4 December 2026).
- [x] ~~Payment method and timing~~ — Faster Payments, only into the V5C keeper's bank account, never cash; the car is taken only once the money has landed (12 November 2026, Batch B). The keeper must be at collection with photo ID matching the V5C; exceptions only by prior arrangement (4 December 2026).
- [x] ~~Opening hours~~ — Mon–Fri 8am–8pm, Sat 9am–6pm, Sun and bank holidays 10am–4pm, UK time (12 November 2026, Batch B). Bank holidays are the England and Wales calendar (4 December 2026). `OPENING_HOURS` in `config/site.ts`, also in the schema.
- [ ] **Hero photography** — one strong daylight shot of a real car we bought. No stock.
- [ ] **Recently purchased cars** — model, year, mileage, photos. The page 404s and the home section renders nothing until car one.
- [ ] **Real seller feedback** — only after real transactions. Never write these ourselves.
- [ ] **Insurance details** — motor trade policy number, if we want it as a trust signal

---

## SEO and analytics

- [ ] **Google Business Profile** — needs a verified address
- [ ] **Social profiles** — Instagram, Facebook, LinkedIn URLs for `Organization` schema `sameAs`
- [ ] **Google Search Console** verification
- [ ] **Analytics choice** — Plausible or GA4. The consent gate is built and empty; the chosen provider drops into `AnalyticsGate` and inherits the blocking.
- [ ] **Enable Vercel Web Analytics on the project, then flip `WEB_ANALYTICS_ENABLED`** (5 December 2026). Cookieless page-view counts are built and switched off in `config/site.ts`: the project's Analytics tab is not enabled, so `/_vercel/insights/script.js` returns 404 and loading it would log an error on every page. Once the owner enables it in the Vercel dashboard (Project → Analytics), set the constant to `true` and redeploy; the cookie and privacy policies switch their wording with it. Those two paragraphs need the solicitor's eye along with the rest.

---

## Nice to have / later

- [ ] **Dedicated Range Rover Sport page** — currently covered on `/sell-my-range-rover`. It has real search volume of its own and warrants `/sell-my-range-rover-sport` with its own hand-written copy.
- [ ] **Plate typeface decision** — the registration input uses letter-spaced condensed bold as the sanctioned fallback. Decide whether to license a Charles Wright lookalike.

---

## Resolved

Kept briefly so nobody re-chases them.

- ~~Trading name~~ — The Motor House, confirmed 29 August 2026
- ~~Airtable base ID and API key~~ — live; superseded by Supabase from Phase B
- ~~Resend API key~~ — live. The *verified sending domain* half of this was closed too early: see the open item in Phase C.
- ~~Seller photo upload flow~~ — now Phase B scope, not a later task
- ~~`/export` telling the seller which channel their car took~~ — sentence removed 12 October 2026. CLAUDE.md section 11 won. `test/channel.test.ts` now fails if any public page says it again, and `INTERNAL_PATTERNS` in `agent/guards.ts` already covered Maya.
- ~~`export-coast.jpg` showing a car on the right-hand side of the road~~ — replaced 12 October 2026

### Added 19 November 2026

- [ ] **Drop-off address** — `DROP_OFF.address` in `config/site.ts`. Drop-off and the £50 bonus are built and switched off; they stay off until both the address exists and `DROP_OFF.enabled` is flipped.
- [ ] **Drop-off bonus terms** — when the £50 is paid, and any conditions on it. The site would say only "we add £50 to the offer" until told more.
- [ ] **History check provider and key** — `PROVENANCE_PROVIDER` and `PROVENANCE_API_KEY`. Likely Car Analytics' trade service; the adapter reports itself unwired until that integration is built against their documented API.
