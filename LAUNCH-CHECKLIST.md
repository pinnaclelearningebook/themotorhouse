# LAUNCH-CHECKLIST.md

Everything between today's production site and a public launch. Started 5 December 2026, after the photo-uploads release.

**Who does what.** Sid holds the accounts, billing and DNS. Alex supplies the business facts and makes the business decisions. Claude Code does code, config and CLI changes, and verifies. These owners are proposed; swap any that are wrong. Anything that needs a payment, a new account, a password or a DNS record is Sid's: Claude Code cannot do those, and will say exactly what it needs.

**Statuses:** `Not started` · `Waiting on Sid` · `Waiting on Alex` · `Built, switched off` (code is done, needs a key or a decision) · `Ready` (Claude Code can do it on request) · `Done`.

Every status below was checked on 5 December 2026: environment variables by name with `vercel env ls` (never values), plan with `vercel teams ls`, placeholders in `config/site.ts`, and production leads read without personal data. PENDING-INFO.md stays the detailed record; this file is the order of work.

---

## Summary

| # | Item | Owner | Status | Unblocks |
|---|---|---|---|---|
| 1 | Resend domain DNS | Sid | Not started | 2, 3, 4, seller auto-reply to anyone |
| 2 | `EMAIL_FROM` on our domain | Claude Code | Waiting on 1 | Seller auto-reply, alerts from our own address |
| 3 | Team alerts to both operators | Claude Code | Waiting on 1 | Alex receiving new-lead alerts |
| 4 | Supabase SMTP and code sign-in | Claude Code (Sid: token scope) | Waiting on 1 (auth URLs done 5 Dec) | Admin sign-in by code, auth email from our domain |
| 5 | Mailboxes hello@ and privacy@ | Sid | Unconfirmed | Published addresses actually receiving mail |
| 6 | SMS provider | Sid, then Claude Code | Built, switched off | Text alert to the team on each completed lead |
| 7 | Car Analytics keys and integration | Sid, then Claude Code | Not started | Vehicle lookup on production, history check |
| 8 | Vercel Pro | Sid | Not started (on Hobby) | Commercial use within Vercel's terms |
| 9 | Supabase Pro and backups | Sid, then Claude Code | Not started (free tier) | Daily backups, no project pausing |
| 10 | ICO number into config | Alex, then Claude Code | Waiting on Alex | Privacy policy and company details complete |
| 11 | Phone and WhatsApp number | Alex, then Claude Code | Waiting on Alex | Call and WhatsApp links across the site |
| 12 | Search Console, Bing, sitemap | Sid, then Claude Code | Not started (deliberately: launch day) | Indexing |
| 13 | Uptime monitor | Sid, then Claude Code | Not started | Knowing about an outage before a seller does |
| 14 | Error tracking | Sid, then Claude Code | Not started | Seeing production errors |
| 15 | Retention enforcement on | Owner says "switch on", Claude Code does it | Built, running as a dry run | Personal data actually deleted on schedule |
| 16 | The three Alex questions | Alex | Waiting on Alex | Final copy for Discovery, company cars, non-runners |
| 17 | The four unlabelled production leads | Sid | Done (left as they are) | Nothing; closed |
| 18 | Launch-day smoke test, including Sid's real enquiry with photos | Claude Code, with Sid on a phone | Waiting on all above | Launch |

The solicitor review is **after launch**, not a blocker (Alex's decision, 5 December 2026; see the end of this file).

---

## Email

### 1. Resend domain DNS
**Owner:** Sid · **Status:** Not started · **Unblocks:** 2, 3, 4, and the seller auto-reply reaching anyone.

Resend sends only from a domain it has verified, and `gmail.com` can never be one. Right now operator alerts go from Resend's `onboarding@resend.dev`, which delivers only to the Resend account holder.

- Sid adds `selltothemotorhouse.co.uk` in the Resend dashboard and puts the DNS records it shows (SPF, DKIM, and a return-path MX) at the domain's DNS host.
- The API key in our environment can only send; it cannot list or add domains (checked today: Resend answered "restricted to only send emails"). So Claude Code cannot do this step or read its status. Either Sid reads the status in the dashboard, or puts a full-access key in `.env.local` for a one-off check.
- Done when Resend shows the domain as verified.

### 2. `EMAIL_FROM` on our domain
**Owner:** Claude Code · **Status:** Waiting on 1 · **Unblocks:** the seller auto-reply, and alerts sent from our own address.

`EMAIL_FROM` and `EMAIL_FROM_OPERATOR` change to the verified domain (for example `offers@` and `alerts@`; Sid or Alex picks the names). Claude Code updates both in Production, Preview and Development from the CLI, redeploys, and sends one test from preview to an operator address.

### 3. Team alerts to both operators
**Owner:** Claude Code · **Status:** Waiting on 1 · **Unblocks:** Alex receiving new-lead alerts.

`OPERATOR_EMAILS` was narrowed to one address because of the Resend sandbox sender. Once 2 is live, widen it back to both operators. If the temporary Gmail is replaced at the same time (item 5), update `ADMIN_ALLOWLIST` too and run `npm run sync-admins`, because the allow-list and the `admin_users` table must agree.

### 4. Supabase SMTP and code sign-in
**Owner:** Claude Code (Sid: token scope) · **Status:** Waiting on 1 · **Unblocks:** admin sign-in by code; auth email sent from our domain.

- Run `npm run configure-auth <site> --smtp <sender@domain>`, then flip `CODE_SIGN_IN_AVAILABLE` in `lib/admin/auth.ts` (currently `false`) in the same change.
- Before that, Sid adds `analytics_logs_read` to `SUPABASE_ACCESS_TOKEN`, so that a failed auth email can be diagnosed rather than guessed at.
- **Auth URLs: done 5 December 2026.** Production's Site URL was already `https://www.selltothemotorhouse.co.uk`. The redirect allow-list also held `http://localhost:3000/admin/auth/callback`, which was removed: it is now exactly `https://www.selltothemotorhouse.co.uk/admin/auth/callback`, with no `vercel.app` or localhost entry. Applied with `scripts/configure-auth.mjs` and read back. Localhost stays on staging only.
- Sid confirms a real magic-link sign-in on `https://www.selltothemotorhouse.co.uk/admin/login`, requested from the same browser the email is opened in (sign-in uses PKCE, so a link requested in one browser fails in another).
- Done when a real magic link and a real code both sign in on the production domain.

### 5. Mailboxes hello@ and privacy@
**Owner:** Sid · **Status:** Unconfirmed · **Unblocks:** the published addresses actually receiving mail.

Both addresses are on the live site (`CONTACT` in `config/site.ts`, the privacy policy and the footer). Sid confirms that mail sent to each one arrives in a real inbox. This is also when the temporary `themotorhouse.uk@gmail.com` is replaced with a Workspace address in `OPERATOR_EMAILS` and `ADMIN_ALLOWLIST` (see item 3).

---

## Alerts and monitoring

### 6. SMS provider
**Owner:** Sid, then Claude Code · **Status:** Built, switched off · **Unblocks:** a text to the team on each completed lead.

The adapter is built for The SMS Works (`lib/adapters/sms.ts`, chosen 12 November 2026). The text carries no personal data. It stays off until all of these exist:

- `SMS_PROVIDER=thesmsworks`
- `SMS_API_KEY`
- `OPERATOR_SMS_NUMBERS`
- `SMS_SENDER` (optional)

Sid opens the account and puts the key and numbers in `.env.local`. Claude Code pushes them to Vercel and sends one test text from preview.

### 13. Uptime monitor
**Owner:** Sid, then Claude Code · **Status:** Not started · **Unblocks:** knowing about an outage before a seller does.

No monitor exists. Sid picks a provider and opens the account. Claude Code proposes the checks and writes them down in ARCHITECTURE.md: home, `/valuation`, `/api/vehicle/lookup` once 7 is live, and the daily cron runs. Alerts go to the operators.

### 14. Error tracking
**Owner:** Sid, then Claude Code · **Status:** Not started · **Unblocks:** seeing production errors instead of hearing about them.

Nothing is installed. Sid chooses a provider (one from the Vercel Marketplace is simplest) and opens the account. Claude Code wires it so it scrubs personal data before sending. A new processor has to be added to the privacy policy before it goes live; it joins the after-launch solicitor review.

---

## Vehicle data

### 7. Car Analytics keys and integration
**Owner:** Sid (account and keys), then Claude Code (integration) · **Status:** Not started (this is Step 3, waiting for go-ahead) · **Unblocks:** vehicle lookup on production; the admin "Run history check" button.

**Production has no vehicle-data key of any kind today.** No DVLA, DVSA or Car Analytics variable exists in the Production environment (checked today). Step 1 of the form cannot identify a car, so every seller goes through manual entry. This is the largest gap between the live site and the form as designed (CLAUDE.md section 9, lever 9: recognition).

Sid opens the trade account and puts the keys in `.env.local`. Claude Code builds the adapter against Car Analytics' documented API, mocks it in tests, verifies on preview, then on production. The history check stays admin-only, run by a person, never automatic.

---

## Platform

### 8. Vercel Pro
**Owner:** Sid · **Status:** Not started; the project is on **Hobby** (checked today) · **Unblocks:** running a trading business within Vercel's terms.

Vercel's Hobby plan is for personal, non-commercial use. The Motor House is a trading business, so it needs Pro before launch. Pro also adds team seats (for Alex) and longer log retention. Upgrading is a billing step, so Sid does it in the dashboard. After the upgrade, Claude Code checks nothing changed: domains, env vars, crons and preview protection.

### 9. Supabase Pro and backups
**Owner:** Sid (upgrade), then Claude Code (verify and document) · **Status:** Not started; production is on the free tier · **Unblocks:** daily backups of every lead; no project pausing.

On the free tier there are no automated daily backups, and an inactive project can be paused. Neither is acceptable once real sellers' data is in it. Sid upgrades the production project only; staging can stay free. Claude Code then confirms that daily backups appear, decides with Sid whether point-in-time recovery is worth adding, and writes the restore steps into ARCHITECTURE.md.

---

## Business details

### 10. ICO number into config
**Owner:** Alex (register), then Claude Code · **Status:** Waiting on Alex · **Unblocks:** a complete privacy policy and company details block.

`COMPANY.icoNumber` in `config/site.ts` is still `AWAITING_RESPONSE`, and renders nothing in production. As a data controller the business will very likely need to register with the ICO and pay the fee. Once the number exists, Claude Code puts it in config, checks where it renders, and removes the PENDING-INFO.md line.

### 11. Phone and WhatsApp number
**Owner:** Alex (supply), then Claude Code · **Status:** Waiting on Alex · **Unblocks:** call and WhatsApp links in the header, footer, contact block and schema.

`CONTACT.phone` is `AWAITING_RESPONSE`. Per the owner's decision of 19 November, both stay hidden until the number is supplied just before launch. Claude Code fills the config slots, checks each place they appear at 375, 768 and 1440, and checks the `telephone` field in the JSON-LD.

---

## Search

### 12. Search Console, Bing and sitemap
**Owner:** Sid (Google and Microsoft accounts, DNS), then Claude Code · **Status:** Not started, deliberately: the owner said nothing goes to search engines until launch · **Unblocks:** indexing.

On launch day:

1. Sid verifies a Google Search Console domain property with the DNS TXT record Google gives.
2. Sid submits `https://www.selltothemotorhouse.co.uk/sitemap.xml`. It lists 46 URLs, all returning 200 today.
3. Sid imports the property into Bing Webmaster Tools, which verifies it from Search Console.
4. Claude Code checks `robots.txt`, canonicals and the sitemap once more beforehand, and confirms `/admin` and `/api` are disallowed.

---

## Data

### 15. Retention enforcement on
**Owner:** the owner says "switch on"; Claude Code does it · **Status:** Built; running daily in production as a dry run · **Unblocks:** personal data actually deleted on schedule.

The owner's instruction of 4 December stands: dry run until the owner says "switch on" at launch. Then Claude Code:

1. Reads the latest dry-run row in `audit_log` and reports what the first real run would delete.
2. Runs `vercel env add RETENTION_ENFORCE production` with the value `true`, then redeploys.
3. Checks the next run's audit row.

Photo deletion with the explicit token was proven on staging on 5 December.

### 17. The four unlabelled production leads
**Owner:** Sid · **Status:** Done, closed 5 December 2026: left as they are · **Unblocks:** nothing further.

Decision: they are incomplete, have no contact details, and their origin is unknown, so they stay as they are. They are already hidden from the inbox as incomplete, and retention removes them 12 months after their last activity. Kept below for the record.

Production has 13 leads: 9 labelled `admin-test`, and these 4 with no label (read today without personal data):

| Lead | Created | Status | Contact details |
|---|---|---|---|
| `48824f9b` | 21 Oct 2026 | declined | none, incomplete |
| `e8c8b014` | 31 Oct 2026 | new | none, incomplete |
| `307d16dd` | 31 Oct 2026 | new | none, incomplete |
| `c56c28c4` | 25 Nov 2026 | new | none, incomplete |

None of them can be contacted: they stopped before step 4.

---

## Decisions

### 16. The three Alex questions
**Owner:** Alex · **Status:** Waiting on Alex · **Unblocks:** final wording in the FAQ, home, about page, guides and Maya; the target model list.

From CONTENT-PLAN.md, "Step 4: [NEEDS ALEX]":

1. **Discovery:** is the Discovery (not the Discovery Sport) an export target model?
2. **Company cars:** when the keeper on the V5C is a company, what do we ask for?
3. **Non-runners:** do we collect them, and how?

The site uses interim wording for 2 and 3 (`SPECIAL_CASES` in `config/site.ts`), so each answer lands in one place.

---

## Launch day

### 18. Final smoke test
**Owner:** Claude Code, with Sid on a phone · **Status:** Waiting on everything above · **Unblocks:** the launch.

Claude Code runs:

- the 46-URL sweep: 200s, footer and company line, security headers, 0 console errors, 0 CSP violations, the analytics script returning 200;
- `/admin` redirecting to login;
- a real magic-link sign-in on the production domain;
- the security policy allowing only the production photo store, and only on `/admin`;
- yesterday's retention audit row;
- the uptime monitor showing green.

Then Sid's real enquiry, on production, from a phone:

1. Sid submits a real enquiry about a car Sid owns, all four steps, using **"Add photos"** at step 2 to upload at least one photo.
2. Check `/admin`: the lead appears with its photos (loaded through signed links), its answers and its score.
3. Check the auto-reply arrives from our domain, and the email and text alerts reach both operators.
4. Claude Code labels the lead `admin-test`, so it stays out of the counts.

This is the first time "Add photos" is used on production: on 5 December it was verified on staging and by inspecting the production build, without writing a lead to production.

---

## After launch

- **Solicitor review**, not a launch blocker. Alex decided on 5 December 2026 that there is no solicitor at this stage. When it happens it covers the privacy policy, terms, cookie policy, the outstanding-finance guide, the Web Analytics paragraphs, and any processor added since (error tracking, item 14). Owner: Alex. Until then, the policies stay exactly as they are: plain English written from Alex's facts and from what the code actually does.

## Open, not blocking launch

- Margin floors, landed-cost defaults, recon and CRA contingency, and the days-to-sell table (Alex). Until these exist the dashboard shows "not calculated" rather than inventing a figure.
- Trading address (Alex). Needed for drop-off, Google Business Profile and local pages, not for launch.
- Maya: stays off until her privacy wording, consent copy and mic test are done (PENDING-INFO.md, Phase D).
