# Greenfield International School, Jaipur — Admissions Enquiry Kit

Draft front-end exercise on fictional facts (**Ref. No.: ASJi/HR/TASK/2026/026**).  
This repository is for learning and review only. It is **not** a legal opinion and does not establish legal standing for any website or school.

---

## How to Open It (5 lines)

1. Install dependencies: `npm install`
2. Start the local preview server: `npm run dev`
3. Open `http://localhost:3000` in your browser (test at 360 px mobile width and desktop).
4. Run the automated test suite: `npx tsx --test tests/enquiry.test.ts`
5. Build for review: `npm run build`

*(Note: While the interactive preview uses Vite + React + Tailwind for the AI Studio runtime, all core form logic — validation, bilingual dictionary, submit adapter, URL/console hygiene helpers, and Consent Banner Kit v2 — lives in framework-agnostic modules inside `src/kit/` with zero React dependencies.)*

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

The bottom analytics choice bar reuses my Consent Banner Kit logic (`src/kit/consentBanner.ts` and `src/components/ConsentBanner.tsx`), kept strictly separate from the form’s child-data consent step.

Weaknesses fixed from my Version 1 notes:
1. **Removed asymmetric button emphasis:** Version 1 made “Accept” visually louder than “Decline”. Version 2 gives **Accept analytics** and **Decline analytics** identical border, background, height, and contrast weight.
2. **Added reopen / withdrawal flow and keyboard Escape handling:** Version 1 had no obvious way to reopen preferences after closing. Version 2 adds a persistent **Analytics choice** button in the footer, handles `Escape` gracefully without implying consent, and returns keyboard focus to the trigger button.
3. **Strict default-off gating:** In Version 2, `shouldRunAnalytics()` returns `false` for both `unset` and `declined`. Only an explicit click on Accept flips the preference, and in this demo **no real analytics script loads either way**.

---

## Safe Handling & Submit Adapter

- **No URL storage:** Form answers live only in temporary React memory and never appear in the query string or hash fragment.
- **No console logging of personal data:** Neither the form nor the submit adapter prints names, emails, phones, or messages to the browser console.
- **Configurable submit adapter (`src/kit/submitAdapter.ts`):** One function (`createSubmitAdapter`) handles submission in either `dummy` mode (the default — zero network calls, returns a non-identifying reference like `GF-DEMO-4821`) or `endpoint` mode (sends a minimized JSON payload containing only the single chosen contact method to a configured URL).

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

Run all 14 automated tests with Node’s built-in test runner:

```bash
npx tsx --test tests/enquiry.test.ts
```

What they cover:
1. Step 1 validation and mapped DOM focus IDs
2. Step 1 passing on valid fictional child data
3. Step 2 email validation while ignoring unused phone input
4. Step 2 international/Indian phone validation
5. Step 2 optional message max-length check
6. All Step 3 consent checkboxes starting unticked
7. Step 3 blocking submission until guardian, contact, and keep boxes are all ticked
8. EN/HI language switch translating active error messages while preserving codes
9. Submit adapter rejecting incomplete consent even in dummy mode
10. Dummy mode making zero `fetch` calls and writing no personal data to console
11. Endpoint mode sending only the single selected contact channel and notice version
12. URL hygiene check rejecting personal keys and confirming excluded fields are absent
13. Full three-step happy path passing
14. Consent Banner Kit v2 staying off by default and supporting withdrawal

---

## One Design Choice That Is Truly Mine

**Asking for Email *OR* Phone — never both — while silently keeping both drafts if the parent toggles.**

Most school enquiry forms force parents to enter *both* an email address and a phone number, even though the school only needs one channel to reply. I chose a single segmented toggle so families pick whichever method suits them best (for instance, email for an overseas parent in a different time zone, or phone for a local family). At the same time, switching between Email and Phone does not wipe what they already typed, and the submit adapter’s minimized payload includes **only** the selected channel. It reduces unnecessary personal data while staying forgiving on a small phone screen.

---

## Where I Used AI

I used AI assistance during this task for:
- Drafting the initial TypeScript/React scaffolding, Tailwind responsive layout, and bilingual English/Hindi translation phrasing (which I reviewed for plain, respectful wording).
- Generating the automated `node:test` test cases under `tests/enquiry.test.ts` and the fictional courtyard illustration (`src/assets/images/greenfield_campus_jaipur_*.jpg`).
- Checking keyboard focus flow, ARIA attributes (`aria-describedby`, `aria-invalid`, `role="alert"`), and wording against the brief’s rules (avoiding legal overclaims and prohibited words).

I am ready to walk through and explain every module, validation rule, banner change, and test in my own words during review.
