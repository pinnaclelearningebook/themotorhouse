# Content plan

## Batch B — business facts from Alex (12 November 2026)

Branch `business-facts`, preview only. Every fact below came from the owner's brief; anything the brief did not settle is in **[NEEDS ALEX]**, not on the page.

### Not on the site, by instruction

- **Drop-off and the £50 drop-off bonus.** Built on 19 November 2026 (how-it-works section, FAQ entry, terms clause) and switched off: `DROP_OFF.enabled` is false and there is no address, so nothing renders, including in the FAQPage schema.
- **Phone and WhatsApp numbers.** Config slots exist (`CONTACT.phone`, `CONTACT.whatsapp`); every link is hidden while they are placeholders.
- **ICO number.** Config slot exists; the trust strip, footer and privacy page show it only once it is set.
- **Founder names, bios, photos, team, premises.** Removed from `/about`.
- **Reviews.** There was no reviews section to hide — none has ever been built. Nothing renders.
- **Maya.** `agent_enabled` stays false and the launcher is hidden on every public page (`AGENT_LAUNCHER_PUBLIC = false`).

### [NEEDS ALEX]

Answered items are kept, struck through, with the date, so the reasoning survives.

**Company and contact**

1. ~~Confirm the company name stays.~~ **Approved 19 November 2026.**
2. **Phone / WhatsApp number**, once decided.
3. **ICO registration number**, once registered.
4. ~~Name a privacy contact?~~ **Answered 4 December 2026:** `privacy@selltothemotorhouse.co.uk` and the company. No person named.

**How we buy**

5. ~~"We book free collection within 48 hours."~~ **Answered 4 December 2026:** "We aim to collect within 48 hours of you accepting." Never promised.
6. ~~Who has to be at collection.~~ **Answered 4 December 2026:** the V5C keeper, with matching photo ID; paid only into the keeper's bank account; exceptions only by prior arrangement.
7. ~~Two unconfirmed lines.~~ **Answered 4 December 2026:** leave both out ("collection takes under half an hour", "seven days can be extended").
8. ~~"We pull the car up from the DVLA record".~~ **Answered 4 December 2026:** now "we look up your car from its registration" (home); the form says "vehicle".
9. ~~"We buy with our own money".~~ **Answered 4 December 2026:** removed from `/about`, its hero and its description.
10. ~~Bank holidays — which calendar?~~ **Answered 4 December 2026:** England and Wales.
11. **Finance and the amount paid.** "The amount that lands in your account is the amount we agreed" now adds "minus any finance we settle with your lender for you" on how-it-works, the thank-you page and the FAQ (4 December 2026).

**What we buy**

12. ~~Vans and motorbikes, form wording.~~ **Answered 4 December 2026:** the form's help text, hints, buttons and photo prompts say "vehicle" where it reads naturally; headings, titles and SEO copy keep "car". Photo prompts for "the seats and the wheel" and "the back seats" are unchanged and optional. Still not tested end to end with a van or bike registration — there are no DVLA keys yet.
13. ~~Guide figures on the page.~~ **Answered 4 December 2026:** public pages say "any make". The 15-year, 150,000-mile and £3,000 figures are internal: shown on `/admin/settings`, gone from the home page, the FAQ (and its schema) and Maya's knowledge, and her guard no longer allows a pound figure.

**Retention — all answered 4 December 2026, in `config/retention.ts` and migration `20261204090000`**

14. ~~What counts as a sold car.~~ A lead whose status is purchased or completed: `collected`, `listed`, `shipped` or `sold`.
15. ~~When the 12-month clock starts.~~ From the last activity on the lead.
16. ~~"Postcode area".~~ The letters only, "SW" from "SW1A 1AA".
17. ~~Anonymise or delete after six years.~~ **Delete.** The lead, its offers, checks, costs, conversations and audit rows, and its vehicle unless another lead uses it. Photos go first; the record on the next daily run.
18. ~~Text-chat transcripts.~~ 90 days, the same as voice.
19. **When to switch it on.** Production runs it daily as a **dry run** — it logs what it would delete and deletes nothing — until Alex says "switch on" at launch.

**Legal (for the solicitor)**

20. **No solicitor has reviewed the new privacy policy, terms or cookie policy.** Noted in PENDING-INFO.md.
21. ~~International transfers.~~ **Answered 4 December 2026:** the privacy policy says transfers outside the UK, for example to US-based providers, are protected by the UK International Data Transfer Addendum to the Standard Contractual Clauses. Still worth the solicitor's eye.
22. **If Maya is switched on,** the privacy and cookie policies must first add Anthropic, ElevenLabs and the assistant's storage. In PENDING-INFO.md.

**Admin and alerts**

23. ~~`target_models` in production.~~ **Answered 4 December 2026:** Evoque and Velar added, with an `audit_log` row.
24. **SMS alerts.** Recommended provider: The SMS Works (3.1p + VAT per UK text, Nov 2026). To switch on: an account, the JSON Web Token as `SMS_API_KEY`, `SMS_PROVIDER=thesmsworks`, and the team's numbers in `OPERATOR_SMS_NUMBERS`.
25. **Team emails** for `OPERATOR_EMAILS`. The alert already goes to every address in it.

### Found on the way, for the small-fixes session

- `/api/cron/enrich` accepts any request carrying an `x-vercel-cron` header, which anyone can add. The new retention route accepts only `CRON_SECRET`. Not tested against production, since that would trigger a production job.
- The ABI salvage-code PDF linked from the Category N guide still 404s (audit, 31 October).
