# Kontract

A standalone Next.js + TypeScript application for project agreements, collaboration and project-specific support. Nigerian naira; amounts stored as integer kobo.

## Landing photography

The Nuur-inspired public landing page uses two newly generated, locally hosted images:

- `public/landing-coworking.webp`: Use case: photorealistic-natural. Asset: panoramic 2.1:1 website hero background in the Kontract landing page. An authentic modern Lagos creative coworking studio with warm concrete, dark olive walls, lush courtyard visible through tall windows. Two Nigerian freelance professionals in candid concentration near the outer thirds, one working at laptop on right, one leaning beside an open notebook on left. The central third must be low-detail and dark enough for centered white HTML headline, with faces away from the center; editorial reportage, daylight, honest texture and dark forest green / natural amber palette. No text, watermark, lettering, badge, or website mockup. Fill the frame edge to edge.
- `public/landing-collaboration.webp`: Use case: photorealistic-natural. Asset: landscape editorial photograph for the secondary feature image of Kontract homepage. A Nigerian independent creative consultant in an olive shirt and their client in a simple ivory top, reviewing a few layout proofs together at a modest contemporary Lagos design studio, candid expressions and natural postures. Frame from mid-torso to desk, subjects centered, meaningful physical details (notebook, tablet, papers without legible text), muted cream and green, soft warm late-afternoon daylight, analog editorial texture. No text or logos, no watermarks, no mockup.

## Run locally

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Without Supabase configuration the app opens a **clearly labelled sample workspace**. It persists on that browser only and offers freelancer/client role switching. Sample invitations are not cross-device links. The sample environment is not live authentication or a substitute for the backend.

## Enable live accounts and durable data

1. Create a **staging Supabase project**. Apply all files under `supabase/migrations` in order. These create private storage, row-level security, atomic funding operations and a realtime message publication.
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` locally and in Vercel Preview environment variables. Never expose the service role key to the browser.
3. Under Supabase Auth, enable email sign-in and configure a transactional email provider via SMTP. Customize the sign-in email template to include `{{ .Token }}` so the UI's one-time-code flow works. Set an appropriate email rate limit.
4. Enable Google in Supabase Auth. Create Google OAuth web credentials using the callback URL shown by Supabase; configure the client ID and secret there. Add the stable staging URL and localhost to Supabase Site URL / redirect allowlist; allow `/auth/callback` on those origins.
5. Use two separate browser profiles and real email addresses to run the full contract lifecycle. The service-role server routes authenticate the user, check party permissions, then perform validated mutations. Client database access is read-only and constrained by RLS.
6. For AI drafting, set `AI_API_URL` to an OpenAI-compatible **chat completions** endpoint, `AI_API_KEY`, and `AI_MODEL`. The API expects JSON-object structured output. No provider or model is hardcoded. Without these settings AI returns an explicit unavailable state. Model output is validated and requires user review before it changes a draft.
7. `npm run build` then deploy to a **Vercel Preview** with `vercel deploy`. Do not promote to production until live identity and storage tests pass. Configure preview access suitable for the testers; OAuth must use a stable allowlisted origin.

## Verification

### Current staging workflow

- Fund the first milestone before the recipient can accept. A client accepting a freelancer’s invitation funds and accepts in one action. In the reverse direction the client funds first and the freelancer accepts separately.
- The personal and business test wallets are separate. Pay later is simulated. An unused first-milestone hold is returned on decline, requested changes, or revocation; invite expiry does not yet return holds automatically.
- In an active funded project, the freelancer submits a milestone with files and/or a delivery note. Submissions have their own history, separate from chat. The client reviews the milestone, requests a revision, or releases a test payout.
- In Wallet & credits, reserve hub, energy or ride credit, then open **Redeem voucher** to issue a code and save the PNG receipt. A voucher stays reserved until the receiving desk confirms it. Codes work only during the project window in West Africa Time. The `/vouchers` lookup reveals only the voucher amount and validity, plus the field for hub access.
- On a backend-connected staging environment, configure `KONTRACT_VOUCHER_DESKS` as a server-only JSON map from verified email addresses to supported voucher categories. Anyone holding a code can preview the limited receipt; only an authorized test desk can confirm its category. In the browser-only sample, desk confirmation is simulated, and the code works only on that browser. Bolt and inDrive are illustrative, with no provider integrations.

```sh
npm run typecheck
npm test
npm run build
```

The automated suite tests the lifecycle and financial invariants, and runs the actual migration against embedded PostgreSQL (PGlite) with mock Supabase auth/storage schemas. Database tests exercise RLS, privileged RPC access, racing reservations and invitation identity checks. This is not a claim that a remote Supabase service has been configured or exercised.

## Architecture

- `lib/domain.ts`: validated terms, lifecycle transitions, integer allocation, credit accounting and payout ledger.
- `app/api/[...path]/route.ts`: authenticated server boundary, four-attempt optimistic concurrency loop, private file signing, business workflows, draft extraction and AI generation.
- `supabase/migrations/001_kontract.sql`: relational profiles, businesses, memberships, opportunities, applications, financing, messages, files and drafts. Each contract stores its immutable term snapshots, approvals, milestones, submissions/activity, credits, ratings and ledger in a versioned JSON aggregate. Atomic compare-and-swap writes keep related money changes indivisible.
- `components/workspace.tsx`: responsive workspace and sample environment. Realtime message subscriptions are backed by 15-second authorized refreshes, including contract status, to recover missed events.

### API surface

All endpoints except the OAuth callback require authenticated Supabase cookies. POST requests must originate from the app's own origin.

| Endpoint | Purpose |
|---|---|
| GET `/api/bootstrap` | Authorized contracts, profile, businesses, opportunities, applications, financing and saved draft |
| POST `/api/contracts` | Create a validated draft with author role and recipient email |
| POST `/api/command/:id` | Validated lifecycle action; optimistic concurrency and current-version checks |
| POST `/api/join` | Claim a hashed, expiring invitation using the signed-in verified email |
| GET `/api/workspace/:id` | Authorized project state, messages and file metadata |
| POST `/api/message` | Send a party-only project message |
| POST `/api/upload` | Private project attachment (multipart, 10 MB) |
| GET `/api/file/:id` | Authorized 60-second signed download URL |
| POST `/api/extract` | PDF/DOCX draft text extraction (multipart, 10 MB) |
| POST `/api/ai` | Server-side validated draft suggestions |
| POST `/api/draft`, `/api/profile` | Save personal draft/profile |
| POST `/api/business`, `/api/opportunity`, `/api/apply`, `/api/award` | SME workflow and transactional award conversion |
| POST `/api/finance` | Persist a clearly marked test underwriting outcome and repayment schedule |

### Credit and payment invariants

- Eligibility: accepted and funded, duration **strictly greater than 5 days**, value **strictly greater than ₦100,000**.
- One shared allowance starts at 5%, adjustable up to 10% of project value. Category amounts are not separate caps.
- Reserved + used credit counts toward lifetime project allocation. Repayment never replenishes it. Cancelled, unused reservations free capacity.
- Reservations cannot exceed remaining unsettled project proceeds. Used amounts are deducted FIFO from milestone payouts, without a second hub charge.
- Releases and redemptions are idempotent. Two writes against the same revision cannot both succeed; the losing request reloads and revalidates.
- Disputes pause payouts. Resolution requires a proposal from one party and acceptance by the other. Cancellation cannot bypass funded obligations or outstanding credit.
- Changes to accepted but unfunded terms invalidate approvals and invitations. Funded contracts cannot be silently rewritten.

## Test-only boundaries

Funding, payouts, vouchers, bank connections and credit assessments are simulations in **both** sample and authenticated workspaces. No bank account is connected, no real escrow exists and no real lending decision is made. Bolt, Drive and the energy-provider references are demo labels, not confirmed partnerships.

Document parsing requires selectable PDF text; scanned documents prompt manual entry. Voice dictation depends on browser support and explicit microphone permission. Actual external identity, email delivery, Google OAuth, storage, provider AI and cross-device acceptance require provisioned credentials and must be verified before claiming the working MVP is live.

## Staging acceptance checklist

- Two accounts: create, copy invitation, join as the intended email, request changes, resend, approve, fund, submit, revise, release and rate.
- Outsider cannot access contracts, messages, attachments, RPCs or invitation details.
- Reload/logout preserves live state; expired/revoked links and stale approval versions are rejected.
- Private upload/download, PDF and DOCX extraction, malformed files and unreadable scanned PDFs.
- Google sign-in and email-code delivery on the stable staging hostname.
- Reconnect messages after network interruption and observe the other party's milestone changes.
- SME posting, application, award, agreement creation and test financing outcomes.
- Keyboard navigation, dialog focus, 390 px mobile layout, missing AI configuration, exceeded credit cap and repeated payment attempts.

## Operations

Use Vercel request logs for endpoint failures and Supabase auth/database logs for sign-in or policy issues. Do not log contract text, emails, documents or secrets. Schema changes are additive migrations; deploy from the lockfile. Roll back the app using Vercel Preview history without deleting database records. Real payments, automated dispute adjudication, hourly billing and multi-member business administration are out of scope for this release.

## Minimal UI and invitation checkout update — 16 November 2026

Home now uses two actions, a compact summary, and project rows. Navigation collapses to an icon rail and persists across reloads. The supplied wordmark is rendered in solid green with a CSS mask. Colab public HTML/CSS and the previously inspected Chaise account-selection frame informed spacing and typography; Colab `/create` redirects to login, so no authenticated creation screen was inspected.

Invitation links now offer Sign in or Skip and review. The public POST preview endpoint accepts only a high-entropy invitation token, checks pending state, expiry and revocation, and returns terms/version/expiry only. It does not expose identities, messages, files or financial history. Acceptance and funding still require the authenticated invited recipient. Sample links remain restricted to the browser where they were created.

Checkout offers simulated Wallet, Card, Paystack and Pay later. These are test paths, not actual provider integrations or a real wallet balance. No card credentials are collected. Pay later provides a business setup wizard, fictional document upload, demo bank linking, and explicitly scripted approval/decline. Live-configured uploads are private, scoped to the owning business and validated by the server. Approved financing is tied to the selected contract before it can fund a milestone. Use fictional documents only in this test release.

Validation: 29 unit/database tests, TypeScript, production build; browser verification of collapsed-nav persistence, guest preview, card funding, financing upload/assessment/funding, and 390px mobile layout. Hosted two-account authentication remains unverified until Supabase and OAuth configuration is completed.

## Freelancer-first homepage and support requests

`/` is now the public homepage, with a credited Christina Morillo/Pexels photo and a short product walkthrough. `/workspace` opens the app. Existing `/?join=` invitations redirect to the workspace without losing the token. Creation defaults to freelancer; the sample client switch sits under the workspace selector.

The Details step includes optional Hub, Transport and Energy selections. Location, illustrative hub selection and requirements are stored within versioned contract terms, and included in a downloadable follow-up request from Overview. These are requests, not credit reservations or confirmed bookings. Staff dispatch and a real hub directory are not configured. In sample mode nothing is transmitted to staff. Real credit eligibility and shared caps remain unchanged.
