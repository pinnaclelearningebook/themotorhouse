# Content plan

## Batch B — business facts from Alex (12 November 2026)

Branch `business-facts`, preview only. Every fact below came from the owner's brief; anything the brief did not settle is in **[NEEDS ALEX]**, not on the page.

### Not on the site, by instruction

- **Drop-off and the £50 drop-off bonus.** Held until there is a drop-off address. Nothing about drop-off appears anywhere.
- **Phone and WhatsApp numbers.** Config slots exist (`CONTACT.phone`, `CONTACT.whatsapp`); every link is hidden while they are placeholders.
- **ICO number.** Config slot exists; the trust strip, footer and privacy page show it only once it is set.
- **Founder names, bios, photos, team, premises.** Removed from `/about`.
- **Reviews.** There was no reviews section to hide — none has ever been built. Nothing renders.
- **Maya.** `agent_enabled` stays false and the launcher is hidden on every public page (`AGENT_LAUNCHER_PUBLIC = false`).

### [NEEDS ALEX]

**Company and contact**

1. **Confirm the company name stays.** It is shown on preview builds only (`COMPANY_IDENTITY_CONFIRMED = false`); production keeps showing no legal identity, which is the audit's P0 gap. Worth weighing while deciding: "GB Vehicle Exports (CYP) Ltd" tells a seller that cars are exported, and to Cyprus — which CLAUDE.md section 11 says the seller is never told about their own car. The footer, privacy policy and terms must name the company by law, so the name itself is what would carry that message.
2. **Phone / WhatsApp number**, once decided.
3. **ICO registration number**, once registered.
4. **Name a privacy contact?** The brief says the data controller contact is Alex. The privacy page gives `privacy@selltothemotorhouse.co.uk` and no name, consistent with "no founder names" on the site. Say if Alex should be named.

**How we buy — wording I had to choose**

5. **"We book free collection within 48 hours."** Used verbatim from the brief. Does that mean collection *happens* within 48 hours of acceptance, or that the booking is *made* within 48 hours? The site currently says "book", which promises the smaller thing.
6. **Who has to be at collection.** The FAQ now says the keeper named on the V5C needs to be there (we check the V5C against their photo ID, pay them and notify the DVLA with them). The old FAQ allowed "an adult you authorise". Which is it?
7. **Two unconfirmed lines removed:** "Collection itself usually takes under half an hour" and "If seven days is not long enough, tell us and we will look at it again". Neither was in the brief. Reinstate either if true.
8. **"We pull the car up from the DVLA record"** (home, `/valuation` step 1). Not true today — there are no DVLA/DVSA keys in production, so every seller types the car in. Left as is because it becomes true the day the keys land; say if you want it softened until then.
9. **"We buy with our own money"** (`/about`). Existing copy, unchanged. Confirm it still describes the trading structure.
10. **Bank holidays — which calendar?** England and Wales, Scotland and Northern Ireland have different ones. The site says "bank holidays" without saying which.

**What we buy**

11. **Vans and motorbikes go through the form, and nothing rejects them** (the reg check accepts any UK plate format; the vehicle type from DVLA is stored but never filtered on). But the form is worded for cars: "Is this your car?", "Tell us about the car", a condition area called *Interior*, and photo prompts for "the seats and the wheel" and "the back seats". All of those are optional, so nothing blocks a van or bike seller — they just read oddly. Vehicle-type-aware wording is a follow-up if you want it. **Not tested end to end** — staging is paused and there are no DVLA keys.
12. **Guide figures on the page.** "Up to 15 years, under 150,000 miles, worth more than £3,000 — a guide, not a rule" is on `/`, the FAQ and Maya's knowledge. Confirm you are happy for £3,000 to be public.

**Retention — choices made in the job, all in `config/retention.ts` / the migration**

13. **What counts as a "sold car" (6 years).** Implemented as any car we bought: status `collected`, `listed`, `shipped` or `sold`. A car that was `accepted` but never collected is treated as unsold (12 months). Confirm.
14. **When the 12-month clock starts.** Implemented from the enquiry's *last activity*, not its first day, so a lead still being worked is not wiped. Confirm, or say "from the enquiry date".
15. **"Postcode area."** Implemented strictly: the letters at the start (`SW` from `SW1A 1AA`). If you meant the outward code (`SW1A`), it is a one-line change.
16. **After six years, a bought car is anonymised, not deleted** — the personal details go, the car, offer and sale figures stay. Confirm, or say "delete the whole record".
17. **Text-chat transcripts** follow the enquiry's retention; only **voice** transcripts go at 90 days ("call/voice recordings"). Confirm.
18. **When to switch it on.** The job runs daily as a dry run, reporting what it would delete and writing an `audit_log` row each time. It deletes nothing until `RETENTION_ENFORCE=true` is set in Vercel.

**Legal (for the solicitor)**

19. **No solicitor has reviewed the new privacy policy, terms or cookie policy.** Noted in PENDING-INFO.md.
20. **International transfers.** Vercel functions run in the US (`iad1`), Supabase in Frankfurt, Resend is US-based. The privacy page states that data is processed "in the European Union and the United States" and stops there. The safeguard for each (UK adequacy regulations, the UK–US data bridge, the IDTA) is a legal judgement, so it is not on the page.
21. **If Maya is switched on,** the privacy and cookie policies must first re-add Anthropic, ElevenLabs and the assistant's storage. They were removed because she is off.

**Admin and alerts**

22. **`target_models` in production.** Evoque and Velar are added to the seed (which only applies to a fresh database). Production's setting is unchanged — add them in `/admin/settings`, or tell me to. (Behaviour does not change either way: the matcher is a substring match, so "Range Rover" already catches both.)
23. **SMS alerts.** Recommended provider: The SMS Works (3.1p + VAT per UK text, Nov 2026). To switch on: an account, the JSON Web Token as `SMS_API_KEY`, `SMS_PROVIDER=thesmsworks`, and the team's numbers in `OPERATOR_SMS_NUMBERS`. The text carries no seller data — just the contact method and an inbox link — because an SMS gateway is not on the privacy policy's list of who we share data with.
24. **Team emails** for `OPERATOR_EMAILS`. The alert already goes to every address in it.

### Found on the way, for the small-fixes session

- `/api/cron/enrich` accepts any request carrying an `x-vercel-cron` header, which anyone can add. The new retention route accepts only `CRON_SECRET`. Not tested against production, since that would trigger a production job.
- The ABI salvage-code PDF linked from the Category N guide still 404s (audit, 31 October).
