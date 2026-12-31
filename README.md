# Greenfield International School, Jaipur — Admissions Enquiry Kit

Draft front-end exercise on fictional facts (**Ref. No.: ASJi/HR/TASK/2026/026**).  
This repository is for learning and review only. It is **not** a legal opinion and does not establish legal standing for any website or school.

Built with **plain HTML, CSS, and JavaScript** (no framework, no build step, zero runtime dependencies).

---

## How to Open It (5 lines)

1. Download or clone this repository (`git clone https://github.com/Tanmay28122007/Task-2-.git`).
2. Double-click `index.html` to open it directly in any browser (no server or build needed).
3. Test at **360 px** mobile width and on desktop, including keyboard-only navigation (`Tab` / `Shift+Tab` / `Enter` / `Escape`).
4. Run the automated test suite (Node 18+): `node --test tests/enquiry.test.js` (or `npm test`).
5. Optional local server if you prefer HTTP: run `npm run dev` (runs `python3 -m http.server 8000`) and visit `http://localhost:8000`.

---

## What This Form Collects (Data Minimization Table)

| Field | Why it is needed at enquiry stage | Required or Optional |
| :--- | :--- | :--- |
| **Child’s first name** | To link the admissions desk’s reply to the right enquiry | Required |
| **Class applying for** (Nursery to 12) | To route the question to the right school wing | Required |
| **Academic year** | To check relevant term timelines and availability | Required |
| **Parent or guardian name** | To address our reply politely to the right adult | Required |
| **Email OR phone number** (one only) | One contact channel to answer the enquiry | Required |
| **Preferred time to contact** | Respects work hours and overseas time zones | Optional |
| **Short message** (max 400 characters) | Space for a brief question (e.g. transport or visits) | Optional |
| **Guardian confirmation + two consent boxes** | Records parent/guardian confirmation and separate permissions | Required |

### Deliberately Not Asked at Enquiry Stage

- No Aadhaar, passport, or other ID numbers
- No religion or caste details
- No child or family photographs
- No home / residential address
- No marketing opt-in or website tracking choice mixed into the form

---

## Reading Section 9 of the DPDP Act, 2023 (In Plain Words)

*Draft summary for review — not legal advice. Many details remain **to be confirmed**.*

### What Section 9 asks of a school
- Under India’s Digital Personal Data Protection (DPDP) Act, 2023, a person under 18 years of age is treated as a child.
- Before processing a child’s personal data, a school (as a Data Fiduciary) is expected to obtain **parental consent** — described in Section 9 as consent that can be checked / confirmed (the Act uses the word *verifiable*) — from the parent or lawful guardian.
- Section 9 asks organisations **not** to process a child’s data in any way that is likely to cause a detrimental effect on the child’s well-being.
- It also restricts **tracking**, **behavioural monitoring**, and **targeted advertising** directed at children.
- That is why this form keeps analytics completely outside the enquiry flow, starts all three consent boxes **unticked**, separates “contact me about admission” from “keep this enquiry for follow-up”, and avoids asking for sensitive identifiers.

### What I could not confirm (**to be confirmed**)
- **Exact mechanism for checking parental status:** A simple checkbox does not confirm a real person is the child’s parent or lawful guardian. Final notified rules and accepted checking methods are **to be confirmed**.
- **Possible exemptions:** Section 9 allows the Central Government to notify specific exemptions (for example, certain classes of Data Fiduciaries or purposes). Whether an admissions enquiry form qualifies under any notified rule is **to be confirmed**.
- **Retention period:** How long Greenfield should keep an unanswered or closed admissions enquiry before deleting it is **to be confirmed**.
- **Overseas families:** Parents enquiring from outside India may be subject to additional local rules depending on where they live — **to be confirmed**.
- **Grievance contact & rights workflow:** The real school’s appointed contact, email, and process for withdrawal/erasure requests are **to be confirmed**.
- **Notice wording & language adequacy:** Whether the short notice draft (`GF-ADM-0.1-draft`) covers all required statutory disclosures in both English and Hindi is **to be confirmed**.

---

## Consent Banner Kit Reuse (Version 1 → Version 2 Fixes)

The bottom analytics choice bar reuses my Consent Banner Kit logic (`js/consentBanner.js`), kept strictly separate from the form’s child-data consent step.

Carried over from Version 1:
- **Fails closed:** Broken storage, corrupted JSON, or a changed banner version (`CONSENT_BANNER_VERSION`) resets the stored preference and asks again while keeping analytics off.
- **Plain-text script gating with single-injection guard:** `activateDeferredAnalyticsScripts()` keeps `type="text/plain"` analytics blocks inert until active consent and marks each block so it is never injected twice.

Weaknesses fixed / addressed from my Version 1 notes:
1. **Fixed “styles not bundled”:** All Consent Banner Kit v2 CSS is now bundled directly inside `styles.css`, so the banner renders cleanly with zero separate stylesheet import to forget.
2. **Addressed “scripts that already ran cannot be stopped”:** Browsers cannot unload JavaScript once it has started executing. In this demo no real analytics script loads either way, and for live sites Version 2 tracks whether a deferred script ran during the session — withdrawing consent saves `declined`, blocks future runs, and uses `needsReloadAfterWithdrawal()` to announce clearly that a page refresh is recommended to stop an already-running script.
3. **Additional UX fixes in Version 2:** Equal visual weight for **Accept analytics** and **Decline analytics**, plus a persistent **Analytics choice** button in the footer, `Escape` key handling without implying consent, and keyboard focus return to the trigger button.

---

## Safe Handling & Submit Adapter

- **No URL storage:** Form answers live only in temporary JavaScript memory and never appear in the query string or hash fragment.
- **No console logging of personal data:** Neither the page script nor the submit adapter prints names, emails, phones, or messages to the browser console (also checked by automated test 16).
- **Configurable submit adapter (`js/submitAdapter.js`):** One function (`createSubmitAdapter`) handles submission in either `dummy` mode (the default — zero network calls, returns a non-identifying reference like `GF-DEMO-4821`) or `endpoint` mode (sends a minimized JSON payload containing only the single chosen contact method to a configured URL).

---

## Project Structure

```text
index.html                              Semantic HTML page (header, hero, 3-step form, notice, footer, banner)
styles.css                              Mobile-first plain CSS (360 px to desktop, focus rings, contrast)
assets/images/                          Fictional courtyard campus illustration
js/constants.js                         Shared constants, option lists, initial state
js/i18n.js                              English and Hindi dictionary + template helper
js/validation.js                        Step validation, step moves, error translation, field ID map
js/safeHandling.js                      URL/text personal-data checkers + demo reference generator
js/submitAdapter.js                     Configurable submit adapter (dummy default + endpoint mode)
js/consentBanner.js                     Reused Consent Banner Kit v2 (default-off analytics preference)
js/app.js                               Vanilla DOM controller wiring everything together
tests/enquiry.test.js                   19 automated Node tests (no external packages needed)
```

---

## What This Does Not Do

- It is **not** a legal opinion, legal review, or proof that any page satisfies a law.
- It does **not** actually send, store, email, or back up enquiries on a server.
- It does **not** confirm age, parental identity, or guardianship behind the checkbox.
- It does **not** load any real analytics, advertising, or tracking script.
- It does **not** provide a real grievance officer inbox or automated deletion scheduler.
- It does **not** handle spam protection, rate limiting, or server-side input checks (all needed before any live launch).

---

## Automated Tests

Run all 19 automated tests with Node’s built-in test runner (zero installs required):

```bash
node --test tests/enquiry.test.js
```

What they cover:
1. Step 1 validation and mapped DOM focus IDs
2. Step moves forward only when valid and backward cleanly
3. Step 1 passing on valid fictional child data in EN and HI
4. Step 2 email validation while ignoring unused phone input
5. Step 2 international/Indian phone validation
6. Step 2 optional message max-length check
7. All Step 3 consent checkboxes starting unticked
8. Step 3 blocking submission until guardian, contact, and keep boxes are all ticked
9. EN/HI language switch translating active error messages while preserving typed values
10. Submit adapter rejecting incomplete consent even in dummy mode
11. Dummy mode making zero `fetch` calls and writing no personal data to console
12. Endpoint mode sending only the single selected contact channel and notice version
13. URL hygiene check detecting personal keys and confirming excluded fields are absent
14. Full three-step happy path passing
15. Consent Banner Kit v2 staying off by default and supporting withdrawal
16. Static check confirming no `console.*` or `history.pushState`/`replaceState` calls in `js/`
17. Fail-closed check on corrupted JSON, changed banner version, and throwing storage
18. Deferred `text/plain` analytics script staying inert until accepted and never injecting twice
19. Withdrawal flagging a page-refresh note only when scripts had been active in session

---

## One Design Choice That Is Truly Mine

**Asking for Email *OR* Phone — never both — while silently keeping both drafts if the parent toggles.**

Most school enquiry forms force parents to enter *both* an email address and a phone number, even though the school only needs one channel to reply. I chose a single segmented toggle so families pick whichever method suits them best (for instance, email for an overseas parent in a different time zone, or phone for a local family). At the same time, switching between Email and Phone does not wipe what they already typed, and the submit adapter’s minimized payload includes **only** the selected channel. It reduces unnecessary personal data while staying forgiving on a small phone screen.

---

## Where I Used AI

I used AI assistance during this task for:
- Drafting the HTML, CSS, plain JavaScript structure, and bilingual English/Hindi translation phrasing (which I reviewed for plain, respectful wording).
- Refactoring the prototype into plain HTML, CSS, and JavaScript with zero framework or build step, and expanding the automated `node:test` suite under `tests/enquiry.test.js`.
- Generating the fictional courtyard illustration (`assets/images/greenfield_campus_jaipur_*.jpg`).
- Checking keyboard focus flow, ARIA attributes (`aria-describedby`, `aria-invalid`, `role="alert"`), colour contrast, and wording against the brief’s rules (avoiding legal overclaims and prohibited words).

I am ready to walk through and explain every module, validation rule, banner change, and test in my own words during review.
