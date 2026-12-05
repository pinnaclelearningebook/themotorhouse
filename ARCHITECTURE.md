# ARCHITECTURE.md — The Motor House v2

Technical companion to CLAUDE.md. Read before any work in Phases B–E. Decisions recorded here are binding until changed here.

---

## 1. System overview

```
SELLER                                            OPERATORS (Sid, Alex)
  │                                                       │
  ▼                                                       ▼
┌──────────────────────────┐                   ┌───────────────────────┐
│  Public site (Next.js)   │                   │  /admin (Next.js)      │
│  pages · form · Maya     │                   │  inbox · detail ·      │
│  widget · blog           │                   │  pipeline · settings   │
└────────┬─────────────────┘                   └───────────┬───────────┘
         │ server actions / route handlers                 │ server actions
         ▼                                                 ▼
┌──────────────────────────────────────────────────────────────────────┐
│  Postgres (Supabase)  ·  Supabase Auth  ·  Vercel Blob               │
└────────┬─────────────────────────────────────────────────────────────┘
         │ enqueue on lead events
         ▼
┌──────────────────────────────────────────────────────────────────────┐
│  Enrichment jobs (Inngest)                                           │
│  vehicle → mot → eligibility → landed cost → score → alert           │
│  provenance / valuation only when triggered from /admin              │
└────────┬─────────────────────────────────────────────────────────────┘
         │
         ▼
  External: DVLA VES · DVSA MOT · Resend · ElevenLabs · HPI/Experian · UKVD
```

Three trust boundaries: the public site trusts nothing from the client; `/admin` trusts an authenticated allow-listed user; jobs trust the database. No external API key ever reaches the browser.

## 2. Data model

All tables in Supabase Postgres with row-level security on. Public site writes through server actions using the service role; `/admin` reads/writes as the authenticated user. Timestamps are `timestamptz`, ids are `uuid`.

```sql
leads
  id, created_at, updated_at
  status            enum: new | contacted | offered | accepted | declined |
                          collected | listed | shipped | sold | lost | researching
  channel_recommended  enum: export | domestic | pass | null
  channel_decided      enum: export | domestic | pass | null
  reg               text
  vehicle_id        → vehicles
  -- contact
  name, phone, email, postcode, contact_window
  marketing_consent bool, consent_at
  -- the sale
  reason_for_sale   text
  timeline          enum: asap | this_month | few_months | researching
  finance_outstanding enum: yes | no | unsure
  settlement_known  bool
  part_exchange_interest bool
  fair_price_in_mind int   -- never shown back to seller as an offer
  others_approached text
  -- the car (seller-reported)
  mileage_reported  int
  service_history   enum: full | partial | none
  keepers           int
  condition         jsonb  -- {bodywork, interior, mechanical, tyres: {grade, note}}
  warning_lights    text
  known_faults      text
  modifications     text
  -- operations
  next_contact_date date
  source            text   -- utm / referrer / "maya"
  notes             text

vehicles
  id, reg (unique), fetched_at
  make, model, derivative, colour, fuel, engine_cc, year_of_manufacture
  first_registered  date
  tax_status, tax_due, mot_status, mot_expiry
  co2, euro_status, type_approval, wheelplan
  raw_dvla          jsonb

mot_tests
  id, vehicle_id → vehicles
  test_date, result, expiry_date, odometer, odometer_unit
  defects           jsonb  -- [{type: advisory|minor|major|dangerous, text}]

photos
  id, lead_id → leads, blob_url, shot_type, uploaded_at, width, height, bytes

enrichments
  id, lead_id → leads, created_at, version
  age_at_landing_years     numeric
  target_model_match       bool
  export_eligible          bool
  export_blockers          text[]
  vat_qualifying           enum: yes | no | unknown
  valuation_trade, valuation_private, valuation_retail  int  (null until run)
  valuation_source, valuation_at
  landed_cost              jsonb  -- itemised, from settings at time of run
  projected_margin_export  int
  projected_margin_domestic int
  max_bid_export, max_bid_domestic  int
  days_to_sell_estimate    int
  score                    numeric
  confidence               enum: low | medium | high
  recommended_channel      enum
  reasoning                text[]
  flags                    text[]

provenance_checks
  id, lead_id, provider, run_at, run_by
  finance_outstanding bool, write_off_category text, stolen bool,
  mileage_anomaly bool, plate_changes int, keepers int
  raw jsonb, cost_pence int

offers
  id, lead_id, made_by, made_at, amount, valid_until, channel
  status enum: sent | accepted | declined | expired
  notes

conversations
  id, lead_id, provider, started_at, ended_at, mode enum: text | voice
  consent_recorded_at, transcript jsonb, structured_notes jsonb
  cost_pence int

comparables
  id, logged_by, logged_at, market enum: uk | cyprus
  source text, url text, make, model, derivative, year, mileage
  asking int, sold int, days_listed int, notes

settings
  key text primary key, value jsonb, updated_by, updated_at
  -- shipping_gbp, marine_insurance_gbp, cyprus_clearance_gbp,
  -- cyprus_registration_gbp, cyprus_vat_rate, margin_floor_export,
  -- margin_floor_domestic, cra_contingency_pct, recon_default_gbp,
  -- target_models[], days_to_sell_table, export_slot_open (bool),
  -- operator_emails[], sla_hours

audit_log
  id, at, actor, lead_id, action, before jsonb, after jsonb
```

Every write from `/admin` that changes a lead, offer or setting writes an `audit_log` row. The decision panel shows the enrichment version it was computed from.

## 3. Vehicle lookup — `/api/vehicle/lookup`

```
POST { reg }  →  { vehicle: VehicleIdentity, mot: MotTest[], source: "live"|"cache" }
```

1. Normalise reg (strip spaces, uppercase). Validate against UK formats.
2. Rate-limit: 10/min per IP, 100/day per IP. Return 429 with a plain message.
3. Cache: `vehicles.fetched_at` within 24h → return cached.
4. DVLA VES: `POST https://driver-vehicle-licensing.api.gov.uk/vehicle-enquiry/v1/vehicles` with `x-api-key`. Map to `vehicles`.
5. DVSA MOT History: OAuth2 client-credentials token (cache token until expiry), then `GET /v1/trade/vehicles/registration/{reg}`. Map tests to `mot_tests`.
6. Persist both. Return.

Keys absent → return `{ vehicle: null, mot: [], source: "stub" }` and render the dev banner. Partial failure (DVLA ok, MOT down) returns what succeeded with `mot_unavailable: true`; the form proceeds without pre-filled mileage.

The "Is this your car?" card renders from whatever the two sources returned, in mono.

`make` · `colour` · `fuel` · `engine` · `year` · `mot expiry` come from DVLA and are near-always present. `model` and `last recorded mileage` come from DVSA MOT history, which **does not exist for a vehicle under ~3 years old** — the first MOT is due three years after first use. That excludes much of the export target, which is cars under five years.

**A missing model is a normal state, not an error.** The card shows what is known and asks the seller to confirm the model in a single field. The recognition lever carries on make, year, colour and engine, which together are strongly identifying. `derivative`/trim stays seller-typed until a paid valuation adapter exists.

## 4. Photo upload

`POST /api/photos/sign { leadId, shotType, contentType, bytes }` → signed Vercel Blob upload URL. Client uploads direct, `access: "private"`. On completion, `POST /api/photos/complete` writes the `photos` row, after checking the caller's lead cookie owns the lead and the URL is in this environment's own store. Max 12 per lead; JPG, PNG, HEIC or WebP (by MIME type, or by extension when the browser sends none); originals up to 30MB are accepted, shrunk and EXIF-stripped in the browser, and must then be under 10MB. A failed upload shows a message and never blocks the form. The dashboard shows photos only through presigned GET URLs that expire after 15 minutes, scoped to one file and to reading it; no seller-facing page displays a stored photo. Guided shot list: front-three-quarter, rear-three-quarter, driver-side, passenger-side, interior-front, interior-rear, dash-with-mileage, boot, each-wheel ×4, damage (repeatable).

## 5. Enrichment pipeline

Triggered on `lead.created` and `lead.updated` (debounced 30s). Inngest function with steps:

```
1. ensure_vehicle        — lookup if missing or stale
2. eligibility           — age at landing = today + 5w vs first_registered;
                           target model match against settings
3. landed_cost           — from settings, itemised
4. valuation_if_present  — read any existing valuation; do NOT call paid API
5. score                 — rules in lib/decision/score.ts, pure function,
                           unit-tested, settings passed in
6. persist enrichment    — new version row
7. alert                 — Resend to operator_emails with score, channel,
                           reasoning, deep link to /admin/leads/{id}
```

Paid calls (`provenance.run`, `valuation.run`) are separate Inngest functions triggered only by a button in `/admin`, logged with cost and actor. There is no code path that runs them automatically.

**Everything the decision engine produces is internal.** `export_eligible`, `recommended_channel`, `channel_decided`, `score`, `confidence`, `max_bid`, `projected_margin` and `reasoning` are for `/admin` only. None of them is ever rendered to a seller, included in an email to a seller, or returned by any route the browser can reach. A seller is told a number, and that we collect and pay. Which channel their car went to is not something they are shown or told.

`lib/decision/score.ts` is a pure function `(lead, vehicle, mot, enrichmentInputs, settings) → Enrichment`. It has tests covering: export-eligible target model; too old at landing; target model with provenance flag; domestic high-margin; domestic below floor; Cat N; missing MOT data. Reasoning strings are human sentences, never codes.

## 6. Virtual employee — agent/

```
agent/
  prompt.md          system prompt — reviewed by a human before any change ships
  knowledge/         grounded facts: how-it-works, offer policy, collection,
                     payment, finance, part-ex, what we buy, Cyprus (one page)
  tools.ts           tool schemas + server handlers
  guards.ts          output guards: price/valuation/range regex + numeric-with-
                     currency detection → replace with the standard deflection;
                     car-fact assertions checked against vehicle context
  elevenlabs.ts      provider adapter — create agent, session token, webhooks
```

Session flow: seller confirms car → widget mounts silent with "Talk to Maya" / "Just the form" → opt-in → text mode by default, voice on request → consent modal before mic → ElevenLabs session with `vehicleContext` and `formState` injected → tool calls hit `/api/agent/*` which validate the session belongs to the lead → transcript webhook writes `conversations` on end.

Guards run on every assistant turn server-side before it reaches the seller. A blocked turn is logged with the original text for weekly review.

### 6a. Who Maya runs for

`lib/agent/access.ts` answers this once per request, and everything reads its answer: the valuation page, `/api/agent/session`, `/api/agent/chat`, `/api/agent/notes` and `/api/agent/voice-session`.

```
live     agent_enabled is true. Everyone. A real conversation.
preview  agent_enabled is false and the viewer is a signed-in,
         allow-listed admin. The public site, the real form, the real
         endpoints — labelled on screen, and admin_test on the row.
off      everyone else. No widget, and every door answers 503.
```

The decision is `decideAgentMode({ enabled, isAdmin })`, a pure function, so the row that matters — a visitor who is not an admin gets nothing while the switch is false — is asserted directly rather than through mocked cookies and a mocked Postgres. `test/public-agent.test.ts` then checks the same thing over HTTP against a deployment, because the unit tests cannot tell you whether the deployed build, the real settings row and the real cookie check agree.

It is one function because it used to be five. Each of those places read `settings.enabled` on its own, which was fine while there was one way to be allowed; with two, a door keeping its own copy of the rule is a door the page never offered.

`admin_test` is written at insert, not by a later update. A preview conversation flagged only once something else happens is an unflagged seller conversation until then, and `/admin/review` would count its turns.

The preview costs the public path one thing: `currentAdmin()` is a Supabase `getUser()` plus an `admin_users` lookup, and `/valuation` is public and on the critical path. So it is asked only when the answer can change something — no Supabase auth cookie, no question. The cookie proves nothing; it only earns the real check. The dev bypass sets no cookie, which would have made the preview invisible on localhost, so `adminDevBypass()` is exported from `lib/admin/auth.ts` and called there: one `NODE_ENV`-guarded definition, not a second copy of the condition.

### 6b. The voice path, and what it took to make one turn happen

ElevenLabs is transport. Every spoken turn comes back to us at `/api/agent/llm`, which is an optional catch-all (`[[...openai]]`) because their documentation says the server must implement `/v1/chat/completions` — the URL in the agent config is a *base*, and the real request goes to `/api/agent/llm/v1/chat/completions`. That path did not exist, so every turn 404'd before reaching any of our code, and a 404 on a route that is not there leaves no function log. The handler logs which path was used, because a third party decides it.

Three things all had to be right before a single turn worked, and each hid the next:

1. The route at the path they post to.
2. `customLlmExtraBody` on `Conversation.startSession` — it was `extraBody`, which the SDK drops in silence, and `startSession` is generic over its options so the wrong name typechecks.
3. `platform_settings.overrides.custom_llm_extra_body` on the agent, which defaults to false and closes the socket before the first turn. `scripts/configure-voice.mjs` sets it and exits non-zero if it did not take.

The conversation id is the only thing that tells `/api/agent/llm` which conversation a spoken turn belongs to, and it travels through ElevenLabs to get here — the request carries no cookie, so authorisation is the shared secret plus a conversation that is either live or `admin_test` and under thirty minutes old.

Two things about the response itself:

- **Headers do not leave the platform until the stream produces bytes.** A role-only first chunk goes out before the model is asked, or ElevenLabs waits on headers for as long as the model takes.
- **The terminator and the writes are not in the same place.** `finish_reason` and `[DONE]` go out with the last sentence and the stream closes; the transcript, the guard rows and the note extraction run in `after()`. Both halves of that are scar tissue: writes behind the response had the function torn down with an empty transcript, and writes in front of the terminator had ElevenLabs give up at ~2.5s while a second model call finished.

`stripToolSyntax` cuts the turn at anything shaped like a tool call. She has no tools in speech and the cached prompt describes them, so she reached for one by writing `<invoke name="set_field">` in prose, on its way to the speech synthesiser. `VOICE_ONLY` in `lib/agent/run.ts` tells her; the guard means it does not matter if she forgets.

Verified without a microphone by driving their WebSocket in `text_only` mode against production: five turns, the price refused with the response time, `2996cc` read off the record, no claim to move the form, one `Mm.` filler, 1.8–3.8s a turn, `turn_count` matching the transcript.

## 7. Admin

`app/admin/(workspace)/layout.tsx` checks Supabase session + allow-list, else redirects to `/admin/login`. Every page `noindex`. Routes: `/admin` (dashboard), `/admin/inbox`, `/admin/leads/[id]`, `/admin/pipeline`, `/admin/follow-ups`, `/admin/comparables`, `/admin/settings`, `/admin/review` (Maya guard log).

Inbox query: `lib/admin/inbox-query.ts`. Filters, sorts and pages in Postgres — `.range()` plus `count: "exact"`, fifty rows a page — rather than fetching the lot and sorting in Node, because a filter has to be able to match a row on page nine and the row count has to agree with the rows. `leads` joined to the latest `enrichments`, default order `score desc, created_at asc`, with `sla_breached = now() - created_at > sla_hours and status = 'new'`. Make and model resolve to vehicle ids first: an inner join would silently drop every lead with no vehicle row. Score and car are the two sort keys with no lead column behind them, so they sort within the page and say so in the code.

Every filter lives in the query string (`lib/admin/inbox-query.ts` parses it and writes it back), so a filtered view is a URL an operator can reload, bookmark or send. `hasActiveFilters` is what separates the inbox's two empty states — "no leads yet" and "no leads match these filters", the second with a clear-filters button.

Below `lg` the table is replaced by cards, not wrapped in a horizontal scroller. Nine columns in a 341px window means scrolling sideways to read a row and losing the registration off the left edge, on the one screen whose job is deciding who to ring next while standing next to a car.

Lead detail is five tabs selected by `?tab=`: Overview, Vehicle, Offers, Notes & activity, Contact. Everything the decision engine produces — score, confidence, recommended channel, projected margin, max bid — is wrapped in `InternalOnly`, which carries a visible "Internal only · never shown to the seller" marker. `test/internal-only.test.ts` enforces the other direction: those terms may not appear in `app/(site)`, the public component directories, `components/ui`, or the seller's confirmation email.

### 7a. Hosted auth configuration

Supabase auth has two sets of settings and they share no storage. `supabase/config.toml` configures a local `supabase start` stack; this repository has no such file and never needed one. The hosted project's Site URL, redirect allow-list and email templates live only in that project, so anything set once through the dashboard is invisible here and drifts the moment someone forgets.

It did. On 11 October 2026 a production magic link redirected to `http://localhost:3000` because the hosted Site URL was still the development default and the redirect allow-list was empty, so Supabase refused the callback the login action asked for and fell back to Site URL. The same read found a custom magic-link template that carried only `{{ .ConfirmationURL }}` — no `{{ .Token }}` — while `/admin/login` was telling admins the email contains a sign-in code. The code path worked; the email had never carried a code to type into it.

So hosted auth configuration is set from `scripts/configure-auth.mjs`, through the Management API, and that script is the record of what it should be:

```
node scripts/configure-auth.mjs https://themotorhouse.vercel.app
```

It sets Site URL, the redirect allow-list (production: exactly the live-domain callback, since 5 December 2026; staging: its own callback, localhost and the preview wildcard — a wildcard in production is a redirect any branch deployment can claim), and the magic-link subject and template, then reads every value back and exits non-zero if any did not save. Run it again after any dashboard change to put the configuration back.

The access token needs `auth_config_read` and `auth_config_write`, and they are granted separately. The write makes the change; the read is what proves it landed, so a token holding only one of them fails halfway. `project_admin_write` is not the permission — the API asks for it first and names the auth-specific one only once it is satisfied, which makes the first refusal look like the whole answer.

The URLs and the template go in two separate requests. A free project using Supabase's own sender is refused template writes outright, and Supabase refuses the *whole* `PATCH` if any field in it is a template field — so sending them together means the plan restriction takes the Site URL fix down with it. Split, the URLs land and the template is reported as held. Exit code 0 means everything landed, 2 means the URLs landed with the template held, 1 means something else.

So the emailed code does not work on the free tier, and cannot be made to. `{{ .Token }}` can only be added to the template once the project is on a paid plan or using custom SMTP, which is the same verified-domain question as everything else about email here. Until then the magic link is the only working route in, and `/admin/login` is telling admins about a code that no email contains.

Custom SMTP is behind an explicit `--smtp sender@domain` flag rather than on by default, because Resend refuses to send from a domain it has not verified and the token cannot read the auth logs — a rejected sender would stop every sign-in email with nothing anywhere to show why.

A magic-link sign-in can only be finished by the browser that started it. `@supabase/ssr` hardcodes `flowType: "pkce"` in `createServerClient`, so `signInWithOtp` registers a code challenge with Supabase and keeps the verifier in the requesting browser's cookies; `exchangeCodeForSession` in `/admin/auth/callback` can only redeem the emailed code with that cookie. A link requested from anywhere else — another machine, a script, a different browser — arrives carrying a code nobody can spend and is bounced to `/admin/login?error=link`. Sign-in is something the admin starts themselves. The one route that crosses browsers is a code minted with the service-role key through `auth.admin.generateLink` and typed into the code box, because `verifyOtp` is a direct exchange with no verifier involved.

## 8. Environment variables

```
NEXT_PUBLIC_SITE_URL
SUPABASE_URL · SUPABASE_ANON_KEY · SUPABASE_SERVICE_ROLE_KEY
ADMIN_ALLOWLIST            comma-separated emails
BLOB_READ_WRITE_TOKEN
RESEND_API_KEY · OPERATOR_EMAILS
DVLA_VES_API_KEY
DVSA_MOT_CLIENT_ID · DVSA_MOT_CLIENT_SECRET · DVSA_MOT_API_KEY · DVSA_MOT_SCOPE
DVSA_MOT_TOKEN_URL         issued at registration, contains a tenant id
DVSA_MOT_API_BASE          optional override
INNGEST_EVENT_KEY · INNGEST_SIGNING_KEY
ELEVENLABS_API_KEY · ELEVENLABS_AGENT_ID
PROVENANCE_PROVIDER · PROVENANCE_API_KEY        (optional)
VALUATION_PROVIDER · VALUATION_API_KEY          (optional)
```

Missing optional keys → adapter returns `null` and `/admin` shows the control disabled with the reason. Missing required keys → loud server log and dev banner, never a silent success.

### 8a. Two databases, and the guard between them

Preview, Development and Production shared one Supabase project until 19 October 2026. On the 15th that put six fabricated leads into the production database: the rows had to be visible on a preview to be screenshotted, and the filter that hides our own test rows would have hidden them there too, so they went in unlabelled. The labelling convention was followed exactly and the rows still landed in production, which is as clear as evidence gets that a convention is not a control.

Production keeps the original project. Preview and Development point at **themotorhouse-staging**, through their own copies of `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` — Vercel holds each of those per environment, so changing Preview's cannot reach Production's. Scripts name the project they want: `STAGING_SUPABASE_URL` and `STAGING_SUPABASE_SERVICE_ROLE_KEY` in `.env.local` beside the production pair, never instead of it.

```
node scripts/migrate.mjs --target staging      every migration, in order, ledgered
node scripts/bootstrap-staging.mjs             marks the project as staging, once
node scripts/seed-staging.mjs                  one fake lead per pipeline stage
node scripts/compare-schema.mjs                staging against production, exits non-zero on a diff
node scripts/prove-guard.mjs                   points the seeder at production and checks it refuses
```

`scripts/migrate.mjs` keeps a `schema_migrations` ledger **in the target**, because a runner that decides what to skip by sniffing for a column it expects can only recognise migrations whose shape it can parse. A project that already has the schema and no ledger — production, or any project migrated before the runner existed — is told to run `--mark-applied` rather than discovering the problem by failing on the first `create table`.

**The guard is `scripts/lib/target.mjs`, and it refuses unless the target proves it is not production.** A blocklist would be the obvious shape and the wrong one: it fails open the day somebody adds a third project, and it trusts an environment variable exactly as forgettable as the convention it replaces. Four rules, and the proof lives in the database being written to rather than beside it:

1. the target is not the one named `production`;
2. its URL differs from production's, when production's is known;
3. its own `settings` table carries `environment = 'staging'`;
4. it holds no lead whose `source` is outside `admin-test` and `staging-seed`.

Rule 4 is the backstop and the one that would have caught the mistake: rules 1 to 3 can all be satisfied at once by a single mistyped flag, but a database holding a row somebody is waiting for a phone call about cannot be mistaken for a scratch database. A production lead's `source` is null, so the null arm is the one that must never be relaxed.

Rules 2 and 3 are independent on purpose — rule 3 does not need to know production's address, so it still fires in a CI runner or a stripped shell where rule 2 cannot. `scripts/prove-guard.mjs` runs the real seeder against the real production project twice, once with production's URL visible and once without, and checks the row counts afterwards. `test/staging-guard.test.ts` tests each arm as a pure function and asserts that every seeding script actually *calls* the guard rather than merely importing it — the first version matched the name, which a script that imports it and never awaits it also satisfies.

Seeded rows carry `source = 'staging-seed'`, Ofcom drama numbers (`07700 900xxx`, reserved and unconnectable) and `@example.com` addresses, so they are identifiable three independent ways. They are not labelled `admin-test`, because on staging they are the content and the existing exclusion filter would hide them — the separation is the control now, not the label.

`seed-staging.mjs` also applies `supabase/seed.sql`, so the operating constants come from the file production was seeded from rather than a second copy inside the script. Two lists of margin floors is two lists that disagree the first time one of them changes.

**Auth is per project, so both have to be configured.** `configure-auth.mjs` and `sync-admins.mjs` take `--target`. Production keeps exactly two callbacks; staging also gets `https://themotorhouse-*-…vercel.app/admin/auth/callback`. The 11 October decision against a preview wildcard was about production, where the session a branch deployment could claim reaches real sellers — on staging it reaches ten rows with reserved phone numbers on them, and without it no preview can ever complete a sign-in, which would leave the staging dashboard unopenable and the split pointless.

Staging's magic-link email has the same free-tier limitation as production's: the template cannot carry `{{ .Token }}`, so the link works and the code box does not.

## 9. Decisions log

| Date | Decision | Why |
|---|---|---|
| 2026-10-05 | Postgres (Supabase) replaces Airtable | Scores, transcripts, comparables and auth don't fit Airtable; Supabase bundles auth + storage + RLS |
| 2026-10-05 | Free lookups on every reg, paid checks only from `/admin` | Cost per visitor must stay near zero; cost per *interesting* lead can be pounds |
| 2026-10-05 | Decision engine is rules, not ML | Transparent, testable, tunable by Alex without a deploy; volume too low for anything else |
| 2026-10-05 | No auto-offer path | One wrong automated offer costs more than a year of saved minutes |
| 2026-10-05 | ElevenLabs for Maya v1, provider-swappable | Fastest route to a voice that feels like a person; agent logic kept in-repo |
| 2026-10-05 | Guards on agent output are code, not prompt | Prompts fail quietly; regex and context checks fail loudly |
| 2026-10-05 | The identify card tolerates a missing model | DVLA VES has no model field; DVSA MOT has model and mileage but only after first MOT at ~3 years, which excludes most export-target cars. Verified against the DVLA VES v1.2.0 schema before building. |
| 2026-10-05 | `api_rate_limits` table rather than in-memory counters | `/api/vehicle/lookup` limits are per-IP and must hold across serverless instances; Postgres is already in the stack and no other shared store is |
| 2026-10-05 | Vehicle row written at reg-confirm, lead row at first contact field | CLAUDE.md section 9 requires both reg confirmed *and* contact details before a lead exists; writing a lead at confirm would create uncontactable rows and nothing for the operator alert to fire on |
| 2026-10-05 | Settings seed carries only the two documented margin floors | Landed-cost constants are unconfirmed in PENDING-INFO; seeding invented numbers would let the Phase C decision engine compute plausible margins from fiction. Absent values fail loudly instead. |
| 2026-10-05 | Phone moves to the end of step 1; the lead is created there | The four-step form put contact details at step 4, so a persistence proof showed zero rows at every abandonment point before submit — a seller who described their car and their circumstances and then stopped left nothing at all. One phone field after "Is this your car?" costs the seller almost nothing and turns every later abandonment into a lead someone can ring. Steps 2-4 patch the row. |
| 2026-10-05 | Vercel cron, not Inngest, for enrichment jobs | The pipeline is seven steps finishing in seconds at a handful of leads a day. Inngest adds a third-party dependency, two env vars and a webhook surface — another thing that can fail quietly, and this project has found several of those. A cron hitting an internal route plus a `pending_enrichment` flag does the same work with nothing new to operate. **Fallback:** if Phase D needs step-level durability, retries across minutes, or fan-out, Inngest is the move and the pipeline is written so the steps can be lifted into it. |
| 2026-10-05 | `/admin` sweeps pending enrichments on load, instead of upgrading to Pro | Hobby caps cron at daily, so a failed inline enrichment could sit for hours. Rather than pay for a minute-level cron, the inbox sweeps anything still pending when an operator opens it — which is exactly the moment it matters, since an unscored lead only costs anything when someone is looking for work to do. Daily cron remains the backstop for a day nobody opens the dashboard. |
| 2026-10-05 | The two hard constraints are a test, not a grep | "No automatic paid calls" and "no offer path" were verified by hand. A check nobody is obliged to run is a check that eventually is not run, so `test/constraints.test.ts` walks the source and fails the build on a violation. Both rules were confirmed to fail when deliberately broken, and to pass when restored. |
| 2026-10-05 | Cron sweep runs daily, not every minute | Hobby accounts are capped at one cron run per day; `* * * * *` is rejected at deploy. The inline trigger from step 4 makes the common case immediate, so cron only matters when that trigger fails. **The gap:** on Hobby, a failed inline enrichment waits until 06:00 to be swept. Mitigations, in order of preference: upgrade to Pro and set the schedule back to every minute; or sweep on `/admin` load in Phase C part 2 so an operator opening the inbox catches anything stuck. |
| 2026-10-05 | Enrichment is triggered directly from step 4 as well as by cron | Cron alone means a lead waits for the next tick. A seller submitting at 2pm and the operator being alerted at 2:14 is the wrong experience when the promise is two hours. The server action fires the pipeline inline; cron is the catch-up for anything that failed or was never triggered. |
| 2026-10-05 | The admin auth gate lives in `app/admin/(workspace)/layout.tsx`, not `app/admin/layout.tsx` | The gate was on the `/admin` layout, which in the App Router wraps every descendant — including the login page it redirects to. `/admin/login` 307'd to itself indefinitely, so admin sign-in was unreachable from the moment it shipped. Typecheck, lint and 73 tests all passed: nothing about it is a type error. The login page and the auth callback now sit outside the gated group, and `test/admin-routing.test.ts` fails if the gate moves back. |
| 2026-10-05 | Magic-link sign-in happens in a Server Action; no `NEXT_PUBLIC_SUPABASE_*` pair exists | The login form was a client component reading `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, neither of which was set anywhere — not in `.env.local`, not in Vercel — so sign-in failed locally as well as deployed. Rather than add a second set of names to keep in sync, the Supabase call moved server-side, which the repo needed anyway: `@supabase/ssr` uses PKCE, and the code verifier is a cookie only a server can write. One set of env names, and keys never reach the browser. |
| 2026-10-05 | The allow-list is checked before `signInWithOtp`, not only after sign-in | `signInWithOtp` creates an auth user for any address that asks. Calling it unconditionally let anyone with the URL fill `auth.users` and spend the Supabase email quota, even though RLS would still have denied them data. Checking `ADMIN_ALLOWLIST` first means a stranger's address never reaches Supabase; the page's reply is identical either way, so the list still cannot be enumerated. Verified: submitting an off-list address created zero auth users. |
| 2026-10-05 | `/admin/auth/callback` is a route handler, not a page | PKCE returns a code, not a session, and exchanging it is what writes the session cookies. A Server Component cannot set cookies, so the exchange has to be a route handler. Previously no callback existed at all and the link pointed at `/admin`, which would have arrived carrying a code nobody read. |
| 2026-10-06 | Our server is the brain for Maya; ElevenLabs becomes voice transport later | Section 6 requires guards on every assistant turn server-side before it reaches the seller, which a hosted widget talking browser-to-provider makes impossible. Verified that ElevenLabs supports a custom LLM over an OpenAI-compatible `/v1/chat/completions` endpoint with SSE, so voice can call the same path in Session 6 and the guards cover both modes without being written twice. ELEVENLABS keys therefore move to before Session 6. |
| 2026-10-06 | Nothing is streamed | A guard must see the whole turn before any of it reaches the seller, and half an emitted price cannot be recalled. Costs a beat of latency in text; voice may need sentence-level guarding instead, which is a Session 6 decision. |
| 2026-10-06 | The knowledge base is derived from `config/faq.ts`, not written beside it | A hand-written copy of the FAQ is a second source of truth that drifts, and a confidently wrong policy answer is worse than none. Deriving it means changing `/faq` changes Maya in the same deploy. Entries awaiting a decision are excluded exactly as they are from the page's JSON-LD. |
| 2026-10-06 | Knowledge pages hold facts; behaviour stays in the prompt | My first version put "never tell a seller which route their car took" in a knowledge page, which made that page fail the test that runs every page through the guards. The test was right: a page that cannot be read aloud to a seller is not knowledge. |
| 2026-10-06 | `agent_enabled` fails closed and seeds false | Anything other than exactly true is off, including a missing row or an unreadable settings table. A switch that defaults to on when the database hiccups is not a switch, and the failure mode of shipping her early is a seller being told something we cannot stand behind. |
| 2026-10-06 | The agent session is a random token on the conversation row, and leads are bound to the browser that created them | The session route originally took a `leadId` from the request body. A registration is visible on any parked car, so that let anyone open a session naming a stranger's lead and have `set_field` write to it. Now the route takes only a registration and resolves the vehicle itself, the lead-creation action records the id in an httpOnly cookie, and `/api/agent/notes` accepts a lead only if that cookie vouches for it. |
| 2026-10-06 | Blocked turns are stored in `agent_blocks`, never in the transcript | The transcript is what the seller saw. Keeping the original there would let a later read of the lead resurface a number nobody stood behind; keeping it separately is what makes weekly review possible without that risk. |
| 2026-10-09 | Thinking is off for Maya (`between_tools`) | On claude-sonnet-5-5 thinking is on by default and its tokens come out of the same `max_tokens` budget. With the full system prompt and a 400-token ceiling the budget was spent before any text was produced: a 200 response, an empty assistant turn in the transcript, and a blank bubble for the seller. Maya writes two sentences and the hard rules are enforced by `agent/guards.ts` rather than by reasoning, so thinking bought nothing and cost the reply. An empty completion is now an error rather than a message. |
| 2026-10-09 | Every model call is bounded, and so is the whole turn | `fetch` has no default timeout; one call was observed holding a request open for 60.5 minutes before the socket gave up, which on Vercel spends the entire function budget while the seller watches a typing indicator. A per-call timeout was not enough once the tool loop existed — five rounds multiply it — so a turn runs against a single deadline. |
| 2026-10-09 | Agent tool writes confirm themselves, and enum fields are validated first | `setField` and `appendLeadNote` ignored the Supabase error, so a rejected write reported success and Maya told the seller something was saved when it was not. A timeline of "fairly soon" is rejected by the `sale_timeline` enum, which is exactly how this surfaced. Enum-backed fields are now checked against the values the column accepts before the write is attempted. |
| 2026-10-09 | `AGENT_DEV_FORCE_ON` exists because local and production share one settings table | Flipping `agent_enabled` to true to test Maya locally would have turned her on in production in the same instant. The flag runs her in `next dev` while the stored setting stays false, and is guarded by `NODE_ENV` like `ADMIN_DEV_BYPASS`. |
| 2026-10-09 | Test files run one at a time | Several tests each boot a Postgres compiled to WebAssembly and replay every migration. Run in parallel workers they contend badly enough to hang, so the suite passed file by file and failed when run together — a green run that depends on what else is on the machine means nothing. |
| 2026-10-11 | Voice uses no tools: the car is preloaded, notes are written afterwards | A tool call is a second model round-trip, and at three to four seconds each it was the difference between a conversation and a wait — one turn took 7.2s against 3.7s for the same turn without one. The DVLA record, MOT history and advisories do not change during a call, so they are loaded once server-side and written into the system context; the model never asks. What the seller said is read by a step that runs beside the reply and writes through the same validated writers the text tools use. Text keeps its tools: typing tolerates a pause. |
| 2026-10-11 | Cumulative-prefix guarding, with the response time held to the whole turn | Each completed sentence is checked against everything released so far, so a price split across a boundary is caught by the sentence that completes it. The response time is the exception: its two sentences qualify each other, so a sentence mentioning it is held until the turn can be judged entire — and holding one holds the rest, or speech comes out reordered. Judging it per-prefix blocked her twice for saying exactly the published wording. |
| 2026-10-11 | Two sentences per spoken turn, enforced in code | The prompt asked and the model did not comply — replies ran to four and five sentences. The cap now stops generation at the second complete sentence and cancels the upstream stream rather than paying for words nobody will hear. |
| 2026-10-11 | The response-time guard accepts any published form plus the approved spoken one, judged on both halves rather than exact text | Exact-string matching blocked the FAQ answer, which is published, and a blend of the heading and the spoken clause that added nothing and changed no number. A guard that blocks the site is wrong about the site. What is still enforced is both halves present and nothing added: a changed number, "on a weekday" or a dropped evening clause are all still blocked. |
| 2026-10-11 | Voice is tested on production through an admin-only path, not by turning Maya on | Testing otherwise means making her live to every visitor for the duration. A signed-in, allow-listed admin opens one conversation while `agent_enabled` stays false; `/api/agent/llm` serves that conversation and no other, for thirty minutes. Every refusal while she is off returns the same 503, including for a conversation that does not exist, because distinguishing them answers whether an id is real — and the id travels through ElevenLabs to reach us. |
| 2026-10-11 | A claim of having recorded something, with nothing written, goes to review | The notes step runs beside the reply, so the model does not learn whether the write landed before it speaks. It says "I've put that on the record" either way. When nothing was written an operator rings a lead expecting a figure that is not there, so the turn is logged — shown as spoken rather than stopped, because the seller heard it. |
| 2026-10-11 | ElevenLabs soft timeout on at 3.0s, filler "Mm." | Time to first spoken sentence is a 2.59s median and the model is the whole of it; there is no structural overhead left to remove without changing model. The filler covers the slower turns rather than leaving silence. Configured through their API and read back. |
| 2026-10-06 | No claims about volume, frequency, track record or experience | No car has been bought, so "most weeks" is a fabrication of the same kind as an invented review. Policy is always available instead. Applying the rule repository-wide found two instances already live in blog copy, both rewritten; `agent/guards.ts` blocks the pattern in anything Maya says. |
| 2026-10-05 | Actual money gets its own storage (`car_costs`, `leads.sold_price`), kept apart from projections | The pipeline's per-car P&L had nothing truthful to compute from: `enrichments` holds the decision engine's projected margins and `offers` holds what we offered. A P&L built from projected landed costs would read as realised and would not be, which is the same failure the settings seed refuses — and these are the numbers that decide whether the export channel is worth running. The dashboard now shows projected (Decision panel) and actual (Money panel) as separate sections with different labels, and `lib/admin/pnl.ts` has a test asserting it never reads a projected margin. |
| 2026-10-05 | Purchase price is read from the accepted offer, never stored on the lead | A second editable copy of what we paid is somewhere for the two to silently disagree, and the brand promise is that the offer does not change. One source. |
| 2026-10-05 | A margin with no logged costs is labelled "before costs", not shown as the margin | Zero recorded costs is not zero costs. Recon and shipping are usually the difference between a good car and a bad one, so an unqualified margin that ignores them flatters the export channel exactly where the decision is being made. |
| 2026-10-05 | Pipeline cards move by select-and-submit, not drag-and-drop | Keyboard operable, works on a phone, needs no client JavaScript, and cannot drop a car into the wrong column on a bad swipe. A kanban board is a reading surface here; the precision matters more than the gesture. |
| 2026-10-05 | The offer-entry action is `recordOffer`, and the offers constraint now tests for writes rather than any mention | Offer entry was missing, so purchase price could never be populated and the P&L was dead on arrival. Adding it hit two existing guards, both correctly: the banned-name regex rejects `makeOffer`/`createOffer`, so the function is named for what it does — a person typed the number, we write it down. The "writes to offers only from /admin" check matched any `from("offers")`, including the pipeline's read of the accepted offer; it now looks for `.insert`/`.update`/`.upsert`/`.delete` after the table, and was confirmed to still fail on an insert outside /admin while passing a read. |
| 2026-10-11 | Hosted auth configuration is set from `scripts/configure-auth.mjs`, not the dashboard | The hosted project's Site URL, redirect allow-list and email templates share no storage with `supabase/config.toml`, so a dashboard change leaves no trace in the repository. It drifted: a production magic link redirected to `http://localhost:3000` because Site URL was still the dev default and the allow-list was empty, and the magic-link template promised a code it did not contain. A script that writes the configuration and reads it back is the only version of this that can be reviewed in a diff. |
| 2026-10-11 | The redirect allow-list is the two exact callbacks, no preview wildcard | `https://*-themotorhouse.vercel.app/admin/auth/callback` would let any branch deployment receive an admin session. Previews lose magic-link sign-in as a result — `sendMagicLink` builds `emailRedirectTo` from the request host, so a preview's callback is refused and Supabase falls back to Site URL, landing the admin on production. That is the right failure: a preview is for looking at pages, and `/admin` under `ADMIN_DEV_BYPASS` is a render, not a verification (CLAUDE.md section 17). |
| 2026-10-11 | Custom SMTP stays off until a sending domain is verified | Supabase's own sender works and is capped at two auth emails an hour, which is survivable. Resend will not send from an unverified domain and `gmail.com` can never be one, and the scoped access token cannot read `analytics_logs_read`, so pointing auth email at Resend with the current `EMAIL_FROM` would stop every sign-in email with no log to explain it. Worse than the rate limit. |
| 2026-10-11 | The emailed sign-in code cannot work on the free tier, and the magic link is the only route in | Supabase refuses template writes to a free project using its own sender, so `{{ .Token }}` cannot be added to the magic-link email. Site URL and the redirect allow-list went in a separate request and landed, which fixes the link; the code box on `/admin/login` has nothing to accept until a verified sending domain or a paid plan lifts the restriction. |
| 2026-10-11 | A magic-link sign-in can only be completed by the browser that requested it | `@supabase/ssr` hardcodes `flowType: "pkce"` in `createServerClient`, so `signInWithOtp` registers a code challenge and stores the verifier in the requesting browser's cookies, and `exchangeCodeForSession` in the callback can only redeem the code with that cookie. A link requested from anywhere else lands on `/admin/auth/callback?code=…` and is bounced to `/admin/login?error=link`. Sign-in is therefore something the admin starts themselves; the only route that crosses browsers is a code minted with the service-role key and typed in by hand. |
| 2026-10-11 | One function decides who Maya runs for, and `admin_test` is set at insert | The admin preview gave a second way to be allowed, and "is Maya on?" was being answered independently in five places. Changing all five in step or leaving a hole, and the hole that matters is a seller reaching an endpoint the page never offered. The decision is pure so the row that matters — not an admin, switch false, gets nothing — is asserted without mocking cookies and Postgres, and `test/public-agent.test.ts` re-checks it over HTTP against the deployment. |
| 2026-10-11 | The preview is labelled on screen in both the closed offer and the open panel | Previewing on the real page is only useful because it looks like the real page, which makes it the easiest thing in the project to misread. An operator who forgets which of the two they are looking at is the person most likely to believe Maya is live to sellers when she is not — the `ADMIN_DEV_BYPASS` mistake in CLAUDE.md section 17 wearing a third hat. The label is display only; the prop cannot grant access. |
| 2026-10-11 | A Supabase auth cookie is checked before `currentAdmin()` on the public form | `/valuation` is public and on the critical path, and `currentAdmin()` costs a `getUser()` plus an `admin_users` lookup — two round trips on every anonymous visit for an answer that is no every time. The cookie proves nothing; it only earns the real check. The dev bypass sets no cookie, so it is asked about through the one `NODE_ENV`-guarded predicate rather than a second copy of the condition. |
| 2026-10-11 | Maya is a floating launcher, not a block in the form | The form is four steps tall and she belongs to all of them. In the page flow she moved with whichever step was showing and left the conversation somewhere below the fold. Closed by default and never auto-opening, because CLAUDE.md section 10 is that a seller can fill the form without being spoken to. Minimise keeps the conversation, close ends it and reaches the server for `ended_at` — clearing the screen alone would leave the cookie pointing at a live row and the next conversation would continue the last one's transcript. |
| 2026-10-11 | The opening line is written by the server into the transcript | It was composed in the widget and shown only there, so the conversation on our side began with the seller's first message. prompt.md tells her to disclose in her own first sentence, so with no history she introduced herself again: the same greeting above and below the question. |
| 2026-10-11 | Text replies are capped at three sentences in code | The prompt asked for two and allowed four, and a ceiling in a prompt is a suggestion. Applied after the guards, so a price in a fourth sentence is still caught — trimming first would hand the guards a shorter turn to approve and throw the rest away unseen. "No." then had to stop being an abbreviation, or a reply opening with it counted as one sentence and four got through. |
| 2026-10-11 | `go_to_step` and `trigger_photo_guide` removed until the form consumes them | Both set an effect that the chat endpoint returned and no component read. Calling them moved nothing and returned ok, so she could be told the move succeeded and tell the seller she had taken them to a step they were not on — a false claim nothing could catch, because the tool really did succeed. CLAUDE.md section 10 still lists them; see PENDING-INFO. |
| 2026-10-11 | A `machinery` guard, narrowly, on the form as a source of information about itself | prompt.md has forbidden describing the machinery since Session 5 and she said "the form shows nothing filled in yet" on production anyway. Helping with one named field is the job, so the rule is narrow: what is blocked is the form reported on, not a field named. |
| 2026-10-11 | Colour and trim are car facts, checked against context | The car-fact guard knew makes and spec figures and stopped there, so a paint name was unchecked. DVLA returns a plain colour word in capitals and never a paint name, and `lib/adapters/dvla.ts` sets `derivative` to null on every lookup — so "Santorini Black" or "the D300" against a real record is an invention with nowhere to have come from. The paint name is judged before the base colour, because the base colour of an invented paint name is usually right; it is the brochure word in front of it that was never in the record. |
| 2026-10-11 | Seeds and fixtures carry what a real lookup returns, and no more | The test Defender held `colour: "Santorini Black"` and `derivative: "D300 X-Dynamic HSE"`, neither of which any free source gives us. She read them off her own context correctly, which is why nothing looked wrong — and a car richer than the data is how the vehicle-context bug stayed invisible for weeks. Both the seed and the guard fixture are now DVLA-shaped. |
| 2026-10-15 | Bulk changes write one audit row per lead, never one per batch | A single row saying "12 leads moved to contacted" cannot answer the only question anyone asks of an audit log a month later, which is what happened to *this* car. The previous value is read before the write for the same reason: a log holding the new value and not the old one tells you where something ended up and not what it was. Verified end to end — six selected, five changed, five rows, each naming the actor and the status it came from; the sixth was already at the target and correctly left alone. |
| 2026-10-15 | An operator note is an `audit_log` row, not a notes table | A note is an event: it happened at a time and somebody wrote it, and the only place anyone looks for "what happened to this car" is the timeline. A separate list would mean reading two columns and interleaving them by timestamp. Nothing edits or deletes one, for the same reason the offer amount cannot be edited — a correction is a second note. |
| 2026-10-15 | The canonical falls back to `SITE.domain`, and `VERCEL_PROJECT_PRODUCTION_URL` is gone | That arm was how the wrong canonical shipped: it is the *project's* production hostname, so it returned themotorhouse.vercel.app on every build, production included, and one blank environment variable was enough to put it back on all 34 pages. The domain is not a secret and does not vary by environment, so it is committed and an unset variable degrades to the right answer. The test that was meant to catch this read `process.env` and so was only true on a machine that happened to have the variable exported — it now asserts the fallback itself, with a second test on the removed arm. |
| 2026-10-15 | `suppressHydrationWarning` on `<html>` | The inline script that marks the document scripted adds `data-js` before React hydrates, so every page logged an attribute mismatch. A false alarm, and the noise a real mismatch would hide behind — three admin pages and the home page are clean of console errors now, which is a check worth being able to run. |
| 2026-10-19 | `lib/admin/inbox.ts` keeps the sweep and nothing else | It still exported `inboxRows`, an `InboxRow` shape and a funnel after the table moved to `inbox-query.ts`. Nothing called any of them but a test, and the dashboard had quietly grown its own copy of the funnel — two counting rules for one number, which is how they drift. The funnel is now one pure function in `dashboard.ts` where the dashboard already used it, and the test points at that. CLAUDE.md section 2: no unused exports. |
| 2026-10-19 | `audit.tmp.mjs` moved to `scripts/seo-audit.mjs` rather than deleted | A working script that reads every page in the live sitemap and prints what a crawler sees, committed by accident during SEO phase 1 and left in the repository root, where it failed lint and looked like debris. It is worth keeping and worth running after a release that touches metadata, so it has a name, a home and a comment saying what it is for. Nothing imports it and nothing in CI runs it. |
| 2026-10-19 | The two leftover demo vehicle rows are gone | `RV23TMH` and `LX17ABC` survived the approved deletion of the demo leads, because the leads were deleted and the vehicles they pointed at were not. Invisible in the UI, but fabricated car records sitting in a production table. Removed with their two MOT rows, and the whole database swept for orphans afterwards: nine `admin-test` leads, one vehicle, no dangling references anywhere. |
| 2026-10-19 | Preview and Development move to a second Supabase project, and a guard enforces it | One project served all three environments, which is how six fabricated leads reached production on the 15th: the rows had to be visible on a preview, and the filter that hides our own test rows would have hidden them there too. Separate projects fix the sharing. They do not fix a script pointed at the wrong URL, so `scripts/lib/target.mjs` refuses to write unless the target proves it is not production — four rules, two of them independent of knowing production's address, and the proof held in the database being written to rather than in an environment variable beside it. `scripts/prove-guard.mjs` demonstrates the refusal against the real production project and checks the row counts afterwards. |
| 2026-10-19 | `target_models` was only ever in the production settings table | It existed nowhere in the repository — typed into /admin/settings and never written down — so the new staging project came up without it and its decision engine would have matched no car at all. Now in `supabase/seed.sql` with production's exact value, copied rather than decided: whether the Evoque and the Velar belong on that list is a commercial question. The seed test pins the contents, so it failed on the addition and had to be updated deliberately, which is the check working. |
| 2026-10-19 | Staging's redirect allow-list carries the preview wildcard; production's still does not | The 11 October decision refused a wildcard because any branch deployment could then receive an admin session reaching real sellers. Preview now authenticates against staging, so the worst a claimed session reaches is ten fabricated leads — and without the wildcard a preview's generated hostname can never complete a sign-in, which would make the staging dashboard unopenable and the whole split pointless. Production's two exact callbacks are unchanged. |
| 2026-10-19 | The board drags *and* selects, rather than replacing one with the other | Drag-and-drop was asked for; the 5 October decision against it listed three reasons that are all still true — keyboard operable, works on a phone, cannot drop a car into the wrong column on a bad swipe. So the select stayed, it is the only control below `lg`, and both go through one server action. The select also offers exactly the legal targets, which makes the control its own documentation. |
| 2026-10-19 | The transition map is enforced in the server action, and only mirrored in the board | A drag is one gesture with no confirmation step, so the board does refuse an illegal drop before animating it — but that is a courtesy to the person dragging, not the control, and a client that is wrong, old or hostile can post anything. Proved rather than asserted: the client-side check was deleted, the move re-attempted, and the server refused `new → sold` with the lead still `new`. `lib/admin/transitions.ts` is pure, so every arm is tested without a database. |
| 2026-10-19 | A mis-drop can be undone one stage, and `sold` cannot be undone at all | Without a correction edge a wrong drag needs a database console, which in practice means it stays wrong. `sold` is the exception because the realised-margin figure is computed from it, and a status that can be walked back out of quietly changes a number somebody has already reported. |
| 2026-10-19 | "Withdrawn" is a reason on `lost`, not a status | The brief named Lost, Withdrawn and Rejected; the `lead_status` enum has `lost` and `declined`. Adding a third is a migration and a decision about the business, so the five-item reason list carries it instead. `declined` is reachable only from `offered`, because it means the seller turned an offer down and reaching it from `new` would record a refusal of something never made. |
| 2026-10-19 | The offer write moved to `lib/admin/offers.ts`, shared by the lead form and the board | An offer can now be entered from two places, and two copies of the write would be two copies that eventually disagree about whether the transition was legal — on the board, where a wrong answer is one gesture away. `test/constraints.test.ts` exempts that one named file rather than `^lib/admin/`, and asserts what the exemption rests on: the file is `server-only` and calls `canMove`. |
| 2026-10-19 | Days-in-stage is read from `audit_log`, not `updated_at` | `updated_at` moves when anyone edits anything — a note, a follow-up date, a bulk tidy — so a card showing "2 days in stage" off that column would reset every time somebody opened the lead, which is the opposite of what the number is for. |
| 2026-10-19 | `money` moved from `lib/admin/pnl.ts` to `lib/format.ts` | The board is a client component and `pnl.ts` is `server-only`, so importing the formatter pulled projections, costs and all into the browser bundle and the build refused — correctly. The guard on `pnl.ts` is worth keeping, so the formatter moved out from under it. |
| 2026-11-19 | Company name approved; the production hold is lifted | `COMPANY_IDENTITY_CONFIRMED` flips to true on the Batch B branch, so the footer, privacy policy, terms and schema name GB Vehicle Exports (CYP) Ltd on production once Batch B is approved. The flag and `showCompanyIdentity()` stay, so a future change of company is again one line. |
| 2026-11-19 | The site may say, in general, that some cars are sold overseas | The registered company name says it already, and the privacy policy has to name shipping and logistics partners. What stays internal is everything about a particular seller's car: score, channel, eligibility, target-model status, valuation. The test that guards the public routes was always about those per-car terms, so it is unchanged. |
| 2026-11-19 | Drop-off and the £50 bonus are built and switched off | `DROP_OFF` in `config/site.ts`: off, and it stays off without a real address even if the flag is flipped, because an offer to drop a car off with nowhere to drop it is worse than no offer. |
| 2026-11-19 | The history check is a person's button on an accepted lead, behind its provider key | Paid per run, so it follows the rule every paid check here follows: no automatic path, a confirm dialog, an audit row naming who ran it. Accepted leads only, because that is the point at which the check protects a purchase rather than satisfying curiosity. The provider is unconfirmed, so the adapter has a mock (tests and previews; refused on a production build) and a provider branch that reports itself unwired rather than pretending. Results land in the existing `provenance_checks` table. |
| 2026-12-04 | The 48-hour collection figure is an aim, worded once | Owner's answer: "We aim to collect within 48 hours of you accepting", never promised. `PROMISES.collectionAim` is the only way any page, the FAQ, the terms or Maya states it; `test/promises.test.ts` fails on a sentence that ties 48 hours to collection without "aim", in the source or the built pages, and on any use of the bare `collectionWithinHours` outside config. Maya's guard allows the aim and still blocks "we'll collect within 48 hours". |
| 2026-12-04 | The V5C keeper must be at collection, and is the only person paid | Owner's answer: the keeper named on the V5C is present with photo ID matching it; payment goes only into the keeper's bank account; exceptions only by prior arrangement, with no detail of what one looks like. `KEEPER_AT_COLLECTION` in `config/site.ts`, read by how-it-works, the thank-you page, the FAQ, the terms and Maya's knowledge. Replaces the old "an adult you authorise" wording, which had already gone. |
| 2026-12-04 | Bank holidays are the England and Wales calendar | Owner's answer. The Sunday hours apply on England and Wales bank holidays wherever the seller is; `BANK_HOLIDAYS` in `config/site.ts`, carried into `OPENING_HOURS_LINE`, the footer and Maya's prompt. Nothing computes business hours from a holiday calendar, so this is wording only. |
| 2026-12-04 | A sold car is deleted after six years, not anonymised | Owner's decision. "Sold" is a lead whose status is purchased or completed — `collected`, `listed`, `shipped` or `sold`. Migration `20261204090000` replaces `retention_apply`: the lead and everything that cascades from it go, its audit rows are deleted rather than left with a null `lead_id` and the seller's figures in them, and its vehicle goes unless another lead points at it. A bought car with photos is deleted only once its photos are gone, so a Blob file is never left with nothing pointing at it — files on one run, the record on the next. |
| 2026-12-04 | Unsold enquiries: 12 months from the last activity, postcode area as letters | Owner's confirmation of what the 12 November implementation already did: the clock runs from `greatest(created_at, updated_at)`, and "postcode area" is the leading letters only. The privacy policy now says "after the last activity on your enquiry" rather than "after your enquiry", which was not what the job did. |
| 2026-12-04 | Every transcript goes at 90 days, text as well as voice | Owner's decision. `RETENTION.recordingDays` becomes `transcriptDays`; Maya's structured notes stay with the lead's own retention, because they are the lead's record rather than a recording. |
| 2026-12-04 | Retention stays a dry run in production until launch | Owner's instruction. `RETENTION_ENFORCE` is unset in every environment, so the daily job writes what it would delete to `audit_log` and deletes nothing. Switching it on is one env var, on his word. |
| 2026-12-04 | Transfers outside the UK are stated as covered by the IDTA | Owner's instruction: the privacy policy says transfers outside the UK, for example to US-based providers, are protected by the UK International Data Transfer Addendum to the Standard Contractual Clauses. AI providers are not listed while Maya is off; PENDING-INFO.md carries adding them before she goes live. |
| 2026-12-04 | The buying guide figures are internal | Owner's decision: public pages say "any make". The 15-year, 150,000-mile and £3,000 figures stay in `WHAT_WE_BUY.guide` and are shown only on `/admin/settings`; `test/promises.test.ts` fails if any other file reads them or a public page in the build carries them. Maya's guard no longer exempts the £3,000 phrase, so a pound figure from her is always blocked. |
| 2026-12-04 | The form says "vehicle" where it reads naturally | Vans and motorbikes are bought. Help text, hints, buttons and photo prompts in the form say "vehicle"; headings, titles and SEO copy keep "car", because that is what sellers search for and what the rest of the site says. |
| 2026-12-04 | The pipeline board hides incomplete leads, through the inbox's own rule | Owner's decision after testing the board: a row with no contact details is not a lead, so it is not a card. The rule was written out inline in the inbox query and the sidebar count; it is now `excludeIncomplete` in `lib/admin/exclusions.ts`, used by all three. `test/incomplete-leads.test.ts` runs `pipelineBoard()` against a fake database that applies its filters, and fails when the board's call is replaced by an identity function — checked. |
| 2026-12-04 | One map of page dates, `config/page-dates.ts`, read by the sitemap, the visible "Last updated" line and the WebPage schema | Three things used to carry their own dates and could disagree. A date is the content's, bumped when the words change, never the build's |
| 2026-12-04 | `LastUpdated` renders the date and the WebPage schema together; guides keep BlogPosting dates from frontmatter and show "Published · Last updated" in UK format | Schema that claims a date the reader cannot see is the disagreement that makes both untrustworthy |
| 2026-12-04 | `QuestionList`: question subheadings with the answer underneath and FAQPage schema from the same array, at most once per page. The home teaser asks its own questions, never ones on `/faq` | One string for the visible answer and the schema means they cannot drift; `test/content-depth.test.ts` checks every FAQPage answer is on the built page word for word |
| 2026-12-04 | Model template gains generations, value and known-issues sections, each with a printed sources line; `sought` flag decides the "actively looking for" list | Depth on the pages that carry transactional intent, with the evidence a glance away. Discovery has a page but is not `sought` and has no export section until the owner says otherwise |
| 2026-12-04 | Range Rover Sport and Discovery get their own pages | The Range Rover page covered the Sport "until a dedicated page exists" (CLAUDE.md section 7); the Discovery was the one Land Rover with no page |
| 2026-12-04 | Thin-page floor of 400 words in `<main>` on every indexable page, tested against the build; cookies and guide category pages are the named exceptions | A floor that is only checked by eye stops being checked |
| 2026-12-05 | Whether the offer can move is one sentence, `PROMISES.offerHolds`, read by every surface | Three approved lines said the offer only changes if the car isn't as described, and one of the five reasons is the history check. A test bans the old phrasings in the source and the built pages |
| 2026-12-05 | The form stops asking about part-exchange; the column stays | We do not offer it. Old answers are kept rather than migrated away, because removing data nobody asked to remove is not tidying |
| 2026-12-05 | `SPECIAL_CASES` holds the interim wording for company keepers and non-runners | Neither process is decided; one sentence each, read by the FAQ, the home and about pages and Maya, so the decision lands in one place |
| 2026-12-05 | Security headers from `config/security.ts` via `next.config.ts` `headers()`: HSTS (2 years, includeSubDomains), nosniff, `X-Frame-Options: DENY` plus `frame-ancestors 'none'`, strict-origin-when-cross-origin, a Permissions-Policy with camera, microphone and geolocation off, COOP same-origin, and a CSP listing exactly the hosts in use | A new third party has to be added on purpose. `script-src` keeps `'unsafe-inline'` because a nonce makes every page dynamic and gives up static generation (Next's "without nonces" pattern). The voice paths (/valuation, /admin/review) alone get `blob:` scripts, ElevenLabs and `microphone=(self)`; preview builds alone allow the vercel.live toolbar. `VEHICLE_IMAGE_HOSTS` is where Car Analytics' image host goes. `test/security-headers.test.ts` holds the edges |
| 2026-12-05 | No em dashes in public copy, enforced on the built pages, JSON-LD included | Owner's style decision. `test/em-dash.test.ts`; the title template is now `%s \| The Motor House`. Admin, operator alerts, code comments and docs are out of scope |
| 2026-12-05 | `/llms.txt` is a route built from config, and robots.txt names GPTBot, ClaudeBot, PerplexityBot, Google-Extended and Bingbot | The summary cannot say anything the pages do not. Each named crawler group repeats the disallows, because a crawler that matches its own group ignores `*` |
| 2026-12-05 | Vercel Web Analytics behind `WEB_ANALYTICS_ENABLED`, on, outside the consent banner | Cookieless: nothing stored on the device. Rendered only in Vercel builds, because elsewhere the script path does not exist and a 404 would log an error on every page; the switch exists for the same reason if the project ever turns Web Analytics off. The query string is stripped before sending. The cookie and privacy policies read the same switch |
| 2026-12-05 | OG cards are re-encoded from Satori's PNG to JPEG (q82) | The home card was a 544KB PNG because of its photograph; as JPEG it is 46KB |
| 2026-12-05 | The `vercel` CLI is no longer a devDependency | Nothing imported it, every script and doc runs `npx vercel@latest`, and its dependency tree carried the tar, undici and path-to-regexp advisories. `@vercel/oidc`'s pinned zod is overridden to the patched 4.6 line |
| 2026-12-05 | Skip-to-content link first in every page's tab order; every `<main>` is `#main-content`; breadcrumb, guide-category and source links are at least 24px tall | WCAG 2.4.1 and 2.5.8 |
| 2026-12-05 | `--structure` darkened from `#6B6F6B` to `#676B67` (owner-approved change to a locked token, recorded in CLAUDE.md section 5) | Grey secondary text on the paper-warm bands was 4.28:1, under AA's 4.5:1; Lighthouse marked it on /valuation and the model pages. `#676B67` is the smallest uniform darkening that passes: 4.54:1 on paper-warm, 4.92:1 on paper |
| 2026-12-05 | Seller photos are private. Uploads use `access: "private"`; the dashboard shows each photo through a presigned GET URL minted per page view (`signedPhotoUrl`, 15 minutes, one pathname, `get` only); no public Blob URL exists and no seller-facing page reads the `photos` table | Owner's decision. Uploads had always failed: the production store was created private and the code uploaded public. A leaked dashboard link opens one file for at most 15 minutes. Tested on staging: the bare URL returns 403, a link used on another file returns 403, a 20-second link returns 403 after 35 seconds |
| 2026-12-05 | A separate Blob store for Preview and Development, `the-motor-house-uploads-staging` (private, iad1). Production keeps `the-motor-house-uploads` | Test uploads never land beside real sellers' photos. `BLOB_READ_WRITE_TOKEN` holds the staging token in Preview and Development and the production token in Production. The staging store was connected with the prefix `STAGING_BLOB`, which also created `STAGING_BLOB_READ_WRITE_TOKEN`; nothing reads it |
| 2026-12-05 | Every server-side Blob call passes `token: blobToken()` explicitly (`lib/adapters/blob.ts`) | Left to itself the SDK prefers Vercel's OIDC token plus `BLOB_STORE_ID`, and `BLOB_STORE_ID` is one record shared by Production and Preview that names the production store. Without the explicit token a preview would sign uploads for staging and delete from production |
| 2026-12-05 | The CSP allows the private photo host only on `/admin/**`, read from the environment's own token (`privateBlobHost`), and the uploader reaches only `https://vercel.com/api/blob/` | Public pages load no Blob host at all, so a stored photo cannot be embedded anywhere a seller can see it. The wildcard `*.blob.vercel-storage.com` and the public host are gone from the policy |
| 2026-12-05 | `/api/photos/complete` checks the lead cookie owns the lead before writing a `photos` row | Previously any caller who knew a lead id could attach a file to it |
| 2026-12-05 | Production's redirect allow-list is the one live-domain callback, `https://www.selltothemotorhouse.co.uk/admin/auth/callback`; the localhost callback moved to staging only | Owner's decision. Read before: Site URL already the live domain, allow-list the live callback plus `http://localhost:3000/admin/auth/callback`. Applied with `scripts/configure-auth.mjs https://www.selltothemotorhouse.co.uk` and read back. No `vercel.app` or localhost entry remains in production |
