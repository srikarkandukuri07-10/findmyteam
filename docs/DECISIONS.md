# Decisions

Decisions made after the PRD and TRD were written. **Where this file disagrees with `PRD.md` or `TRD.md`, this file wins.** Add a new entry for every decision that changes scope or architecture.

---

## D1 · Zero-cost stack: Next.js + Supabase (2026-11-03)

**Decision.** Build one Next.js app on top of Supabase's free tier. No paid services until launch metrics justify them.

| Need | Was (TRD) | Now |
| --- | --- | --- |
| Database | Managed Postgres on AWS + PgBouncer | Supabase Postgres (free: 500 MB) |
| Auth | Better Auth, self-hosted | Supabase Auth (free: 50k monthly users) |
| API | Fastify modular monolith | Next.js Server Actions and Route Handlers, plus Postgres functions |
| Realtime chat | Socket.IO server + Redis adapter | Supabase Realtime |
| File storage | Cloudflare R2 | Supabase Storage (free: 1 GB) |
| Background jobs | BullMQ on Redis | Postgres `pg_cron` and Supabase Edge Functions |
| Discovery queue | Precomputed lists in Redis | One SQL function that ranks candidates on each request |
| Hosting | 2 VMs, nginx, Cloudflare Tunnel, Docker | Vercel free tier while building (see note) |
| Repo | pnpm + Turborepo monorepo | Single Next.js app, npm |

**Why.** You set a zero budget. Docker isn't installed locally. The 90-day goal is 2,000 users, which free tiers comfortably handle.

**Superseded TRD sections:** 1, 2, 3 (repo layout), 4, 8 (transport), 10 (Redis, BullMQ, R2), 12 (deploy pipeline), 13. The TRD's data model (section 5), matching design (section 7) and security principles still apply, adapted to this stack.

**Free-tier limits to watch.**
- A free Supabase project **pauses after 7 days without activity**. Fine while building; upgrade before launch.
- Vercel's free (Hobby) plan is for non-commercial use. Fine while building; at launch, move to Cloudflare Workers (free) or a paid plan.
- Supabase's built-in email sender is for testing only and allows only a few emails per hour. Before real users sign up, connect a free SMTP provider (for example Resend's free tier, about 100 emails per day).

---

## D2 · Sign-in: email and password only (2026-11-03)

**Decision.** Sign-up is email and password, with email verification required. **No phone number, no OTP, no OAuth sign-in, no Clerk.**

- Replaces PRD AUTH-1 (GitHub OAuth is removed as a sign-in method) and the founder brief's mandatory phone number.
- **AUTH-2 (new text):** Email must be verified before the account can use Discover, Teams or Messages.
- Bot protection: Supabase Auth's built-in CAPTCHA support with Cloudflare Turnstile (free). Kept from AUTH-4, minus phone and OTP limits.
- Recovery: password reset by email (AUTH-6, minus phone).

**GitHub stays on profiles without OAuth.** Users enter their GitHub username. The app reads public repositories from GitHub's public API and caches them (PROF-3). Nothing is verified about ownership. A "verified GitHub" badge can come later.

**Trade-off accepted.** Without a phone number, one person can create several accounts with several emails. Defences are: unique email, Turnstile, daily connect caps, reports and bans. This is weaker than the original plan.

---

## D3 · Eligibility: B.Tech students only, self-declared (2026-11-03)

**Decision.** Only students currently pursuing a B.Tech can join. At sign-up they declare degree (B.Tech), college, branch and year of study. Verification is not required to join.

- **AUTH-7 (new text):** Sign-up requires declaring an ongoing B.Tech degree, college, branch and expected graduation year, plus accepting the terms and privacy notice (versioned consent record).
- A "college verified" badge (college email, PRD AUTH-3) is optional and comes later.
- Profiles without a badge show "Self-declared".
- Narrows the PRD's audience: design, business and other non-B.Tech students cannot join. B.Tech students of any branch still can.

---

## D4 · No minimum age (2026-11-03)

**Decision.** No 18+ rule. Students aged 16, 17 or over can join. Replaces PRD section 8 "Age" and the TRD's 18+ gate.

**Open legal risk, not resolved.** India's DPDP Act 2023 requires verifiable parental consent before processing personal data of anyone under 18, and limits tracking of minors. Before public launch, get legal advice and decide one of:
1. Collect date of birth and run a parental-consent step for under-18 users.
2. Exclude under-18 users from some features (for example, discovery by strangers).
3. Revisit the age decision.

Until then, the app collects birth year at sign-up so this can be enforced later without asking everyone again.

---

## D5 · Authorization through Row Level Security (2026-11-03)

**Decision.** Every table has Postgres Row Level Security (RLS) turned on, with explicit policies. This reverses the TRD's "Row-level security is not used".

**Why.** With Supabase the browser talks to the database directly, so the database itself must refuse what a user is not allowed to see or change. Writes that touch several rows (accepting a request creates a connection and a conversation) run as Postgres functions inside one transaction.

---

## D6 · B.E. counts as B.Tech (2026-11-03, built; awaiting founder confirmation)

**Decision.** Onboarding accepts **B.Tech or B.E.** Osmania University's affiliated colleges (CBIT, Vasavi, MJCET, Matrusri, Methodist and others) award a B.E., which is the same engineering degree under another name. A B.Tech-only rule would stop students from several top Hyderabad colleges from joining honestly.

**To allow B.Tech only:** remove `'be'` from the `public.degree` enum in a new migration and from the `degree` enum in `src/lib/validation/auth.ts`.

---

## D7 · Name: FMT, short for FindMyTeam (2026-11-03)

Set by the founder. `src/lib/brand.ts` holds the name; renaming means changing that one file.

---

## D8 · Hosting on Vercel, deployed from GitHub (2026-11-03)

Code lives at `github.com/srikarkandukuri07-10/findmyteam`; Vercel builds every push to `main` to production and every other branch to a preview URL. Vercel's free Hobby plan is for non-commercial use, which covers building and testing; revisit before charging anyone or at public launch.

---

## D9 · Visual style: lavender page, cream cards (2026-11-03; colors and dark mode superseded by D16)

Taken from the founder's reference image. Colours are tokens in `src/app/globals.css` (page `#c9c5d3`, cards `#f7f4ea`, accent `#6f5fae`, large-number purple `#9d8ccc`), with a dark variant. Reusable pieces (`Card`, `Chip`, `Stat`, `ButtonLink`) live in `src/components/ui.tsx`. Text and button colours were chosen for readable contrast; the lighter purple is used only for large numbers and fills.

---

## D10 · Hackathon catalogue rules (2026-11-03)

- Any signed-in, **onboarded** user can add a hackathon, up to **5 per day**. Everything goes through database functions; direct table writes are blocked.
- Exact duplicates (same name and start date) are rejected; near-duplicates trigger a warning with links before saving. Admin merge of duplicates arrives in Module 9.
- A hackathon can last at most 62 days, with dates between 2015 and 2035 (past events are needed for profile history in Module 3).
- **No seed data.** Dates and links for real events must come from the founder or users, never from guesses. The list starts empty.
- "Today" for countdown labels is the Indian calendar date.
- Interest rows are private. Users see only their own, plus an aggregate count per hackathon.

---

## D11 · Intentional `SECURITY DEFINER` functions (2026-11-03)

Supabase's advisor warns that signed-in users can call these functions. That is the design: they are the only write path, and each calls `require_onboarded()` first. The checks in `supabase/tests/` prove anonymous and non-onboarded callers are refused. Do not "fix" the warning by revoking access.

---

## D12 · Profile privacy and limits (2026-11-03)

- Other students never read the `profiles` table. They get a safe subset through `get_profile()`: no birth year, consent data, email or account status. Suspended and banned students are hidden from others.
- Up to **15 skills** (each with a beginner / intermediate / advanced level) and **3 roles** per student, chosen from fixed lists seeded in the migration. Adding to those lists is a migration, not a user action.
- GitHub is a username only; LinkedIn is a plain link that must be an `https://…linkedin.com/in/…` address. Both are format-checked in the database.
- A profile counts as "built" at 70% completeness (3 skills, a 40+ character bio and a role).

---

## D13 · GitHub is an optional connection, not a sign-in method (2026-11-03)

Sign-in is still email and password (D2 stands). Onboarding now has an **optional step 2** at `/onboarding/connect`: "Connect GitHub" (OAuth through Supabase `linkIdentity`) and a LinkedIn link, both skippable and available later from the profile.

- When a student authorizes GitHub, the **database itself** fetches their public activity from GitHub's API (extension `http`, function `connect_github`) using the one-time token the server passes along. Students therefore can't submit made-up numbers, and no signing secret is needed. The token is never stored or logged.
- Stored as a snapshot in `github_snapshots`: repository count, followers, the past year's contribution calendar, top 6 repositories (shown as "Top projects") and top languages. The profile shows a "Verified with GitHub" badge.
- The snapshot is refreshed only by disconnecting and connecting again. Automatic refresh would need a server-side GitHub token or stored user tokens; not built.
- The free-text GitHub username field is gone from profile editing. A username typed before this change shows as an unverified plain link until the student connects or removes it.
- Needs setup in two dashboards (GitHub OAuth app, Supabase GitHub provider and "manual linking"); see the module 3 hand-over notes. Until then the Connect button shows "Connecting GitHub isn't available right now".

---

## D14 · Richer profiles are suggested more (internal rule; never shown to students)

Founder's rule: students who give more information are suggested more often by the matching algorithm. "More" means a verified GitHub connection (and its activity), LinkedIn, skills, roles and a bio, i.e. the same facts behind the profile strength score.

- Implement it in Module 4's quality signal (TRD section 7, "Quality" weight), not in the UI.
- **Do not mention it anywhere in the product**: onboarding, profile strength card, settings, emails, help text. UI copy must not promise better matches or visibility.
- Keep the boost modest, so students with sparse profiles, including non-coders for whom GitHub is less relevant, still appear regularly (the PRD's cold-start and fairness requirements still apply).

---

## D15 · Email confirmation switched off for now (2026-11-03)

**Decision.** New accounts are signed in immediately after sign-up, with no confirmation email. This temporarily replaces PRD AUTH-2 (verified email required). Reason: Supabase's built-in email sender only reaches your own team's addresses, and there is no budget for a domain or email provider yet.

- Done by turning **Confirm email** off in Supabase (Authentication → Sign In / Providers → Email). The app already copes: `signUp` goes straight to `/onboarding` when Supabase returns a session, and still shows "check your email" if confirmation is ever switched back on. The database check that onboarding needs a verified email still holds, because Supabase marks accounts confirmed automatically while confirmation is off.
- **Risks accepted for now.** Nobody proves they own the email they type, so (1) fake or mistyped addresses can sign up, (2) someone can register a stranger's address first and the real owner then can't use it, and (3) "Forgot password" only helps when the address is real and email delivery works. A sign-up with an existing address now says "This email already has an account", which reveals that the address is registered.
- **Re-enable before launch** together with a real email sender (Resend with a domain, or Brevo), and send the existing accounts a verification link.

---

## D16 · Exact reference palette, one look, motion (2026-11-03)

- **Colors are measured from the reference image**, not approximated: page `#c4c1cb`, cards `#f6f4e8`, purple fills and big numbers `#a18ccd`, chips and pills `#d2cdd2`, cream accent `#e9e4d0`. They live as tokens in `src/app/globals.css`.
- **No dark mode.** The app used to switch to a dark theme on dark-mode devices, which broke the look. It is now locked to the reference palette (`color-scheme: light`). Do not add dark variants.
- Purple *text* (links, small labels) uses a deeper shade of the same purple, `--accent-ink` `#66549f`, because `#a18ccd` is too pale to read at small sizes. Buttons use the exact purple with dark text.
- **Motion.** Page changes use React `<ViewTransition>` (the `PageTransition` wrapper, one per page): the page being left slides out to the left and fades, the new page slides in from the right; "back" links (`transitionTypes={BACK_TRANSITION}`) run it the other way. Cards and list items fade in from the left in sequence (`.reveal`, `.stagger`), cards that open lift on hover (`.lift`), and buttons respond to hover and press. All of it is switched off for people who ask their device for reduced motion.
- Gotcha: put `PageTransition` around each page's own element, never in a layout (layouts stay mounted, so they never enter or exit).

---

## D17 · Guided onboarding after sign-up (2026-11-03)

Right after sign-up (or the first login) a student walks through three steps with a progress indicator: **1 Create your account** (studies and consent, required), **2 Connect GitHub (optional)** with an optional LinkedIn link, **3 Build your profile (optional)** with bio, skills and roles. Steps 2 and 3 each have "Skip for now". Routes: `/onboarding`, `/onboarding/connect`, `/onboarding/profile`; step logic in `src/lib/onboarding/steps.ts`.

Students who skip steps see the same list on the home page ("Get started") with a "Continue setup" button to the next unfinished step, so logging in later still leads back into the flow.

---

## D18 · Sample students, swiping and teams built early (2026-11-03)

At the founder's request, a first version of **people discovery (Module 4)**, **requests (Module 5)** and a **read-only teams directory (part of Module 7)** was built ahead of order so the product can be tried with realistic data.

- **Swiping.** `/discover` opens on a "Start discovering" card; the deck zooms in. Swipe right (or tap the tick, or press the right arrow) sends a request; swipe left (or the cross, or the left arrow) skips. A skip sends nothing and tells nobody. Limits: 25 requests per 24 hours, a skipped student returns after 30 days, a request expires after 14 days, one live request per pair. Motion uses the `motion` library; everything respects reduced motion.
- **Requests.** `/requests` has Received and Sent tabs. Accepting only connects the two students for now (chat is Module 6). A sender whose request was declined sees the neutral "Not a match right now".
- **Teams.** `/teams` and `/teams/[id]` list teams, members and open positions. Creating teams, joining and invites are still Module 7; the join button is disabled ("opens soon").
- **Ranking stays internal (D14).** Complementary roles and shared hackathon interest lead; a modest boost for fuller profiles exists in the database function, and no screen mentions it.
- **Sample data.** 50 fictional students (emails `@demo.fmt.invalid`), 4 sample hackathons and 12 teams, flagged `is_demo` and labelled "Sample" in the app. 14 students are deliberately in no team. Seed: `supabase/seed/demo-data.sql`. **Remove before launch** with `supabase/seed/remove-demo.sql`; it deletes the sample users, teams and hackathons and everything attached to them.
- Each real account also gets 3 pending requests from sample students so accepting can be tried.

---

## D19 · Waitlist only until launch (2026-11-05)

Before launch the public site is a **waitlist landing page and nothing else**. The founder will promote it with an Instagram reel and a "link in bio".

- **Lock.** `src/lib/waitlist/mode.ts`: while waitlist mode is on, `proxy.ts` redirects every route except `/`, `/privacy` and `/terms` to `/` (sign-up, log-in, auth callbacks and all app pages included), and the sign-up, log-in and password-reset actions refuse to run. It is **on unless `WAITLIST_MODE=off`**, so a missing variable can never open sign-ups. Set `WAITLIST_MODE=off` only in a local `.env.local` to work on the app.
- **Supabase side.** "Allow new users to sign up" must be **off** in Supabase Auth settings, so nobody can create an account by calling Supabase directly with the public key. Existing accounts (founders, the dev tester, sample students) are unaffected.
- **Data.** Table `waitlist`, invisible to the API (RLS on, no policies, privileges revoked). Four public functions: `join_waitlist` (validates everything, one row per email in any case, at most 5 sign-ups an hour per network), `waitlist_standing(code)` (place and referral count, no personal data), `waitlist_stats()` (total and top colleges only), `waitlist_options()` (colleges, branches, roles for the form). A repeat email gets "already on the list" and nothing else. Checks: `supabase/tests/module-6-waitlist.sql`.
- **Fields.** Name, email, college (or a typed one), optional branch, year, roles, an optional "hardest part of finding a team" answer, a B.Tech/B.E. confirmation and consent (`waitlist-2026-11-05`). No phone number.
- **Referrals.** Each person gets an 8-character code; `/?ref=CODE` credits whoever shared it, and each friend who joins moves them up 10 places. `?src=` (or an Instagram referrer) is kept as the source, so the reel's sign-ups can be counted.
- **Spam.** A hidden honeypot field, and the network limit above. The network is stored only as an HMAC with `WAITLIST_HASH_SECRET` (set in Vercel), never as an address. Without the secret (local) there is no limit.
- **Founders' view.** In the Supabase dashboard: table `waitlist` and views `waitlist_daily`, `waitlist_by_college`, `waitlist_top_referrers` (not exposed to the API).
- **Same database for now.** The free plan allows two active projects and the founder's account already has two, so the waitlist lives in the FMT project for now. Move it to its own production project before launch (see Still open).
- **At launch:** invite in waves college by college, with a personal link that fills in the details; set `status` to `invited`, then `joined` with `joined_user_id`; give waitlisters a Founding member badge.

---

## D20 · Roles and private test access (2026-11-06)

- **Roles.** `profiles.role` is `student` (default), `investor` or `admin`. Nobody can change a role from the API (profiles writes are revoked); the founder's account is `admin`. `is_admin()` is the check for policies and functions. Investors arrive with the pitch module (not built yet).
- **Testing while the site is locked (D19).** The full app runs only on previews of the **`dev` branch**: Vercel has `WAITLIST_MODE=off` for Preview + branch `dev` only, and Vercel Authentication protects every preview URL, so only someone logged into the founder's Vercel account can open it. Production (`main`, findmyteam.tech) stays waitlist-only. Locally, `.env.local` has `WAITLIST_MODE=off`.
- **Workflow.** Work lands on `dev` first and is tested on its preview; it reaches `main` (production) only when the founder approves, and stays behind the lock there until launch.
- **Plans are display-only.** A Free and a Pro card describe the plans; no payment provider until the founder approves one.
- **Build order agreed with the founder:** 1 roles and test access, 2 new app layout and homepage, 3 universal search and profiles with photos, 4 Scout (the pop-up swipe deck; skipped people return after 7 days), 5 Messages. Pitches to investors and hosted hackathons come later.
- Checks: `supabase/tests/module-7-roles.sql`.

---

## D21 · Universal search, profile photos and illustrated avatars (2026-11-06)

- **Search (SRCH-1).** The top bar searches as you type (140 ms debounce): people by name, skill or college, and teams by name; up to 6 people and 3 teams, best matches first (name starts with the text, then a word starts with it, then contains it, then skill). Only onboarded, active **students** appear (never admins or investors, never me); results never include emails or birth years. Typed `%` and `_` match literally. 120 searches a minute per student, so the directory can't be scraped. Keyboard: arrows, Enter, Esc, Ctrl/⌘ K. Function `search_everything`.
- **Profile page.** LinkedIn-style header (cover, photo, name) with a **Connect** button that follows the real state from `connection_state`: Connect → Request sent (Cancel) → Connected, or Accept / Not now when they asked first. Connecting from a profile is the same request as a right swipe (same 25-a-day cap).
- **Photos (PROF-1).** Students upload a photo on Edit profile; the browser crops the middle square and stores a 512 x 512 WebP in the public `avatars` bucket under `<their id>/<random name>.webp`. Students can write and read only their own folder; `set_avatar` checks the path; the previous file is deleted on change. Public bucket with unguessable names (like LinkedIn); revisit if photos of under-18 students need to be private.
- **Illustrated avatars.** Anyone without a photo (all 50 sample students included) gets an avatar drawn from their id at `/avatar/<id>`: DiceBear "Notionists" by Zoish, **CC0**, generated on our server, no outside service. Sample students never use photos of real people.
- Photos also show in Requests, team cards and team pages. Checks: `supabase/tests/module-8-search-photos.sql`.

---

## D22 · Scout, the pop-up swipe deck (2026-11-06)

- **Name.** The swipe feature is **Scout** (founder's choice), at `/discover`, in the sidebar and on the home banner ("Start scouting" opens it straight away with `?go=1`).
- **Flow.** The Scout page shows how many students are ready and the requests left today; **Start Scouting** opens a full-screen deck that zooms in over a dark purple backdrop. Cards lead with the photo (or illustrated avatar on a gradient), name, branch and college, then why they fit, roles and skills. Right (drag, ✓ or →) sends a team-up request; left (drag, ✕ or ←) skips for now. A tap, ⓘ or ↑ flips the card in 3D to the full bio, every skill and GitHub numbers. Esc closes.
- **Motion.** Cards tilt and lift as they're dragged, CONNECT / SKIP stamps grow with the distance, the screen glows purple on the right or grey on the left, the card flies off with sparks, the next card rises from the stack, and notices slide in from the left. At the limit the card shakes. Everything falls back to simple fades for reduced motion.
- **Skipped students come back** after **7 days** (was 30, DISC-5), and in the same session the end screen offers "Look at the N you skipped again". Only students appear in Scout, never admins or investors.
- **Fix.** A swipe no longer refreshes the page (that reloaded a new batch mid-deck).

---

## D23 · Messages (2026-11-06)

- **Who can chat (MSG-1).** Only accepted connections. "Message" appears on a connected student's profile and on accepted requests; the first message opens the conversation (`open_conversation`). Sample students can be messaged but never reply, and the chat says so.
- **Live (MSG-3).** New messages, the other person's read position ("Seen") and typing ("typing…" with dots) arrive through Supabase Realtime. Messages and read state use database changes, so RLS decides who receives them; typing uses a **private** broadcast channel `typing:<conversation id>` that only the two members may join (policies on `realtime.messages`). Unread counts show per conversation and on the sidebar (muted and closed conversations left out). Bubbles slide in, days are separated, failed sends can be retried.
- **Text and links (MSG-4).** Up to 2,000 characters; http(s) and www. links are clickable (`rel="noopener noreferrer nofollow ugc"`), nothing else becomes a link. **Link previews are not built:** fetching other sites from our server needs care (SSRF), so they wait.
- **Block and report (MSG-5).** Blocking ends the connection and any pending request, closes the conversation so **neither person can send or read** it, and hides both from each other in Scout, search and requests. The blocked person isn't told. Reports (spam, harassment, fake profile, inappropriate, other, with optional details) go to a table nobody can read from the app; the admin screen comes later. Up to 10 reports a day.
- **Mute (MSG-7)** per conversation. **Limits:** 30 messages a minute per sender (SAFE-3).
- Team group chat (MSG-2) comes with the Teams module. Checks: `supabase/tests/module-9-messages.sql`.

---

## D24 · Early access on the live site (2026-11-07)

The founder and their testers use the real site (findmyteam.tech) before launch, while everyone else still sees only the waitlist.

- **The mark.** An account gets in when its Supabase `app_metadata` has `early_access: true`. Only the server can write `app_metadata` (students cannot), and it travels inside the sign-in token, so `proxy.ts` checks it on every request without a database query. `requireUser()` checks it again.
- **What the public sees.** `/`, `/privacy`, `/terms` and `/login` (titled "Early access"). Every other page sends visitors and non-early accounts to `/`. Signing in with a non-early account is refused, and the session is ended at once.
- **Closed for everyone until launch:** `/signup` and `/forgot-password` (no emails are sent yet). Early-access accounts can change their password while signed in (profile menu → Change password).
- **Granting access.** Admins use **Team access** (`/admin/access`, profile menu): enter an email; if it has no account, set a temporary password and an account is created (confirmed, email and password). Share the temporary password privately; they change it after signing in. Access can be removed there (never from admins). The list shows names only, no emails. Functions: `admin_grant_early_access`, `admin_revoke_early_access`, `admin_list_early_access`. Checks: `supabase/tests/module-10-early-access.sql`.
- The founder's account has early access. The QA test account (`qa-tester@fmt.test`) also has it, for automated checks; remove it before launch.
- A mark given or removed takes effect at the person's next sign-in (or within the hour, when their token refreshes).

## D25 · Google sign-in and the Verified student badge (2026-11-07)

Replaces email and password sign-in (D2, D15, the password parts of D24) and PRD AUTH-1, AUTH-2 and AUTH-6. Clerk with SMS codes was considered for fewer fake accounts and rejected: SMS isn't included in Clerk's free Student plan, India costs $0.10 per SMS, and it would have meant rebuilding every security rule.

- **Sign-in.** One **Continue with Google** button on `/login`, through Supabase's Google provider. It signs students in and, after launch, creates new accounts. Supabase returns to `/auth/confirm`, which finishes the sign-in. `/signup`, `/forgot-password` and `/reset-password` are gone and redirect to `/login`.
- **Before launch.** "Allow new users to sign up" stays **off** in Supabase. An admin adds someone's Gmail address on **Team access**, which creates an account without a password; their first Google sign-in links to it. Anyone else gets "this Google account isn't on the early-access list". `/auth/confirm` also signs out any account without early access.
- **Keep GitHub on.** The Supabase GitHub provider stays on: it powers Connect GitHub (D13), not sign-in.
- **Password sign-in is for local test accounts only.** The login page shows a password form only under `next dev`, for `dev-tester` and `qa-tester`. **At launch:** turn off the Email provider in Supabase (otherwise anyone could still sign up with a password through the API), turn "Allow new users to sign up" on, publish the Google consent screen, and delete the test accounts.
- **Onboarding** starts with the name from the Google account.
- **Verified student badge (optional).** On **Profile → Verify college email** (`/profile/verify`) a student enters a college address and gets a 6-digit code by email.
  - The code is made, emailed and checked inside Postgres, so no student can see or forge one. Only a bcrypt hash is stored. Codes expire after 10 minutes and lock after 5 wrong tries. Each student can request 3 codes an hour, and 90 emails a day can go out in total (Resend's free plan allows 100).
  - Personal mailboxes (Gmail, Outlook, Yahoo, …) are refused. One college address can back only one account.
  - The badge appears only when the address's **domain is approved** by an admin (**Team access → College email domains**). A domain seen for the first time waits for review; once it's approved, everyone confirmed with it gets the badge. Removing an approval removes those badges.
  - Others see only "Verified student" (on profiles and Scout cards), never the address or domain. Admins see domains and counts, never addresses. Unverified students keep every feature.
- **Email sender: Resend** (free plan), from `verify@findmyteam.tech`. The API key lives in Supabase Vault as `resend_api_key`, and the database sends through the `http` extension. Until the key and the domain's DNS are set up, the page says sending isn't switched on yet.
- Tables: `college_verifications`, `college_email_domains`, `college_email_sends` (no student access), plus `profiles.college_verified_at`. Functions: `start_college_verification`, `confirm_college_verification`, `my_college_verification`, `remove_college_verification`, `college_verified_ids`, `admin_list_college_domains`, `admin_set_college_domain`. `admin_grant_early_access` now takes only an email. Checks: `supabase/tests/module-11-google-college-badge.sql`.
- Supabase's migration history has an empty entry named `google_and_college_badge` from a mistaken first apply. The real change is `google_and_college_badge_v2`, which matches `20261107000016_google_and_college_badge.sql`.

## D26 · Three-card onboarding, all-India colleges, private phone numbers (2026-11-11)

Replaces the single onboarding form (D17's step 1) and the "no phone numbers" rule in D2.

- **Flow.** After Google sign-in, a student goes through three cards, never straight into the app:
  1. **You & your college** (required): name (filled from Google), email (from Google, read-only), **mobile number**, college or university, degree, branch, year, graduation year, birth year, the B.Tech/B.E. declaration and consent. The optional **college-email code** for the Verified student badge (D25) sits on this card.
  2. **What you're great at** (required): at least 3 skills with levels, roles (up to 3), interests (optional, up to 8 from a fixed list) and a **bio** (required, any length; the 40-character minimum was dropped on 2026-11-12). Finishing this card finishes onboarding (`onboarded_at`).
  3. **Proof of work** (optional): Connect GitHub, LinkedIn, and **past hackathons** (name, year, Participated / Finalist / Winner; finalists and winners can add the idea, a live link and an MVP or demo link). A "Scout boost" meter shows how complete the profile is. Then a finish screen shows their profile card, with Start Scouting.
  - Leaving halfway resumes at the first unfinished required card.
- **Phone numbers.** Required, Indian mobiles only, stored as `+91XXXXXXXXXX` in `profile_private`, which only the owner can read. No function returns another student's number. One number per account. Not verified by SMS (that costs money; see the Clerk note in D25). Students share numbers in chat if they want to.
- **College or university (changed 2026-11-11).** A plain text box: the student types the name, stored in `profiles.college_other` (3–120 characters, extra spaces removed). The search-and-pick list and the AISHE import were dropped at the founder's request; the `colleges` table, `search_colleges` and `add_college` remain but the app no longer uses them, and existing students keep their `college_id`.
- **Scout boost.** `discover_people` now also rewards the Verified student badge (+0.8), LinkedIn (+0.6), past hackathons (+0.35 each, up to 2) and a best result (winner +0.7, finalist +0.4), interests (+0.2), on top of D16's GitHub, bio, skills, roles and photo. The random term still keeps everyone appearing. The profile-strength checklist uses the same items.
- **Landing page.** With the lock off, the page shows **Log in** and **Sign up** (both Google) instead of the waitlist. On the live site this happens at launch, when `WAITLIST_MODE` is turned off.
- Functions: `save_onboarding_details` (takes the typed college name), `complete_onboarding_profile` (replaces `complete_onboarding`), `add_past_hackathon`, `delete_past_hackathon`, `list_past_hackathons`, `my_onboarding`, `require_account`. The college-email functions now work before onboarding is finished. Checks: `supabase/tests/module-12-onboarding.sql`, plus `module-1-rls.sql` updated.

## D27 · Sign in with an email code or Google; every account confirms its email once (2026-11-11)

Extends D25 (Google only) and brings back AUTH-2 (verified email), without passwords.

- **Screens (rebuilt 2026-11-12).** `/login`: "Continue with Google" on top, then an email box. Entering an email sends a code and moves to `/login/code` ("Check your email"): six digit boxes that accept paste and the phone's code suggestion, submit on the sixth digit, clear on a wrong code, and a resend button that unlocks after 60 seconds. The waiting email is kept in a 15-minute http-only cookie, never in the address bar. After a first Google sign-in, `/verify-email` ("Confirm your email") sends the code by itself and uses the same boxes. Sign-in screens have no page-slide animation (it left old screens stuck in the page) and reload fresh when reached with the back button, so a stale spinner or old email never shows.
- **Two ways in, one page.** `/login` (titled "Log in or sign up") has an email box ("Continue with email") and "Continue with Google". With the email box, Supabase emails a one-time code; entering it signs the student in, creating the account on first use. No passwords anywhere (the local-only password form for test accounts stays, D25).
- **Everyone confirms their email with a code once.** After Google, the student lands on `/verify-email` and must enter a code sent to that Gmail before going further. Nothing else opens until then: `proxy.ts`, `requireUser()` and `/auth/confirm` all send unverified accounts to `/verify-email`.
- **The mark.** `app_metadata.email_code_verified`, set only by `confirm_email_code()`, which checks that the current session itself came from an email code (the token's `amr`), so a Google or password session can't set it. It travels in the token; `/auth/refresh` refreshes the token after it's set. Everyone with an account on 2026-11-11 was marked verified.
- **Correction (2026-11-11, after launch).** The blanket "verified" mark I first gave every existing account let the founder and a friend sign in with Google without a code. Real accounts (not test or sample ones) had the mark removed and their sessions ended, so their next sign-in asks for a code once. If the mark can't be set after a correct code, the student is not let in.
- **Stay signed in for 30 days.** The session cookie lasts 30 days and is renewed whenever the student uses the site. The auth library forces 400 days and ignores `cookieOptions.maxAge`, so `src/lib/supabase/session.ts` (`withSessionLifetime`) overrides it wherever the cookie is written (server, proxy, browser client). A returning student who signs in again with the email box gets a code, because without passwords the code is the sign-in; Google sign-in asks for none once the account is verified.
- **Search and Scout include admins** (they are real students); investors are still left out.
- **Before launch** the email box only signs in existing (early-access) accounts; it creates accounts only once the lock is off.
- **Needs in Supabase before going live:** custom SMTP through Resend, the email templates showing the code (`{{ .Token }}`), "Confirm email" on, sign-ups allowed, and a higher email rate limit. Checks: `supabase/tests/module-13-email-code.sql`.

---

## D28 · Adding a hackathon (2026-11-12)

The add-hackathon form no longer asks for the organizer. The **city** and the **official link** are now required (http or https), so students can check a hackathon is real. Enforced by the form's validation; the database column for organizer stays but is no longer filled.

---

## D29 · Teams v2 and no Events tab (2026-11-12)

Supersedes D28 and the hackathon directory (Module 2 UI) for now.

- **Events tab removed.** The Events tab and the add-hackathon feature are gone from the app. The `hackathons` table stays in the database, unused, so nothing is lost if it comes back.
- **Creating a team.** Six fields: hackathon name (typed text), the hackathon's official link (required, http or https; shown as "Event page" on every team card and team page, opening in a new tab), mode (online or offline), team size including the lead (2 to 10), what the hackathon is about, and who the team is looking for. The creator is the team lead.
- **Up to 3 active teams.** A student can lead at most 3 active teams. The lead marks a team **completed** when its hackathon is over; that frees a slot. Enforced in `create_team()`.
- **Joining.** Anyone can send a request to join (with an optional note) while the team is recruiting. Only the lead accepts or declines. All team members can see who has asked. A declined student can ask again after 7 days; at most 10 requests waiting per student. Sample teams don't take requests.
- **Team group chat.** Each team gets a group chat in Messages when it is created. Accepting a request adds the person to the team and its chat in one transaction; leaving or being removed takes them out. The chat shows lines like "X joined the team". Messages has All · Direct · Teams filters and a Team tag.
- **Status.** The team shows "Team full" when members reach the team size; the lead can stop or restart taking requests; members can leave (the lead can't).
- **Blocking in team chats.** A block between two members of the same team does not hide team-chat messages; it still applies to direct chats, Scout and search.
- **Sidebar.** The Notifications item is removed from the side navigation (the bell in the top bar stays).
- Checks: `supabase/tests/module-14-teams.sql`.

---

## D30 · Fresh start before launch (2026-11-12)

At the founder's request every account and all app data were deleted (`supabase/seed/wipe-all-users.sql`): all 59 accounts (50 sample students, the test logins and the founder's own), every team, chat, request, swipe and profile, and the old hackathon entries. Kept: the reference lists (skills, colleges, branches, roles) and the 10 waitlist sign-ups. Scout now loads up to 50 students at a time (the most `discover_people` returns) and fetches more when the deck runs out, so everyone eligible is shown.

---

## D31 · College email code gives the badge (2026-11-13)

Founder's rule: confirming the 6-digit code sent to a college email is the verification. The Verified student badge is given straight away, with no domain review. Personal providers (Gmail, Outlook and so on) are still refused, one address backs one account, and an admin can still switch a domain off if a fake college appears (`admin_set_college_domain`), which removes those badges. Migration 027 also gave the badge to students who had already confirmed a code.

---

## D32 · Home layout like Vormex: profile sidebar, phone bottom bar, college card (2026-11-23)

Copied the layout of Vormex's home (not its dark theme):
- **Sidebar:** a profile card at the top (banner, photo, name, college, "View your profile"), then the menu. Also in the phone drawer.
- **Phone bottom bar:** Home, Scout, Teams, Requests, Messages fixed at the bottom with the same badges, from the `lg` breakpoint down. It steps aside inside an open chat. The drawer keeps Plans, Settings and Help.
- **Home right side:** "People from your college", up to 4 students with a Connect button (same as a right swipe, so it counts toward the 25 a day). Between the banner and the teams on phones.
- **Same-college matching:** colleges are typed text (D26), so two students match when their college names are equal after lowercasing and cleaning spaces and punctuation (`college_key`). Approximate by nature: "MRU" and "Malla Reddy University" won't match.
- Function `list_college_peers` returns only name, photo, branch, year and college. Checks: `supabase/tests/module-15-college-peers.sql`.

---

## D33 · Teammate posts on Home (2026-11-23)

Home gets a post box ("What type of teammates are you looking for?") and a feed of posts, under the banner.
- **Content:** text with no limit a person would meet (a hidden 20,000-character ceiling only guards the database), an optional hackathon link, one optional photo. A post needs at least one of the three.
- **Team option:** a poster who leads or belongs to an active, recruiting team can attach it. Readers see a team card on the post with **View team & ask to join**, which opens the team page and its existing Request to join. A poster without a team simply doesn't attach one; readers can **Connect** with them directly (a normal team-up request, counted in the 25 a day).
- **Hackathon summary:** when a link is pasted, the server reads the event page and shows **What the hackathon is about**: name, dates, location and online/offline, prizes, team size, and the description. It is read by rules, not by an AI service (nothing paid): Devfolio's embedded data, the page's structured `Event` data, its meta tags, then the visible text. It is best effort: plain sites may give only a name and summary. The summary is shown as plain text only, labelled as automatic, with a link to the event page.
- **Safety of the reader:** the server only fetches public web pages. It looks the address up itself and refuses private, loopback and cloud-metadata addresses on every redirect, allows ports 80/443 only, caps the time (7 s) and size (1.5 MB), and limits each student to 40 link reads a day.
- **Photos:** resized on the phone (max 1280 px, JPEG) before upload to a public `post-images` bucket; each student can write only inside their own folder; the file is removed when the post is deleted.
- **Housekeeping:** a post disappears after 14 days; 5 posts a day per student; Report on every post goes into the existing reports queue; the author or an admin can delete. Blocked people's posts are hidden both ways.
- Not done: expired posts' photo files are not yet deleted (a clean-up job is a follow-up). A hackathon summary saved with a post can't be forged through the app, but someone calling the database directly could store a fake one; it is shown as plain text only.
- Checks: `supabase/tests/module-16-posts.sql`.

---

## D34 · No age limit; birth year not asked (2026-11-30)

At the founder's request there is no age restriction anywhere, and onboarding no longer asks for a birth year, to keep sign-up short.

- **Why now.** A student was stuck on onboarding Card 1 with "Couldn't save your details": the form accepted birth years 1986–2012 but the database only 1990–2015, so the save failed.
- **Database** (`20261130000030_no_age_limit.sql`): the birth-year range check is gone, finishing onboarding no longer needs a birth year, and `save_onboarding_details` has an 8-argument version without it. The old 9-argument version was dropped once the new app was live (`20261130000031_drop_old_save_details.sql`). Existing birth years stay stored, nullable.
- **App:** the Birth year field, its validation and the privacy-page mention are removed.
- **Open risk (D4 still applies).** Without a birth year FMT cannot tell whether someone is under 18. India's DPDP Act needs verifiable parental consent for minors, and Pro's investor pitching says 18+. Revisit before Pro launches or if legal advice requires it.

---

## Still open

- **Leaked-password protection** is off in Supabase Auth (dashboard setting, may need a paid plan). Turn it on before launch if available.
- **Launch switches for sign-in (D25).** Turn off the Email provider, turn on "Allow new users to sign up", publish the Google consent screen, add the Vercel preview URL to Supabase redirect URLs if previews need Google sign-in.
- **Unused Vercel variable.** `GITHUB_SNAPSHOT_SECRET` exists in the Vercel project from an abandoned design (D13). Nothing reads it; delete it in Vercel's settings.
- **Shared database.** Local development and production use one Supabase project. Create a separate production project before launch.
- **Waitlist data (D19).** It sits in the shared project. Before launch, pause or delete one of the two active free projects (the account limit), create the production project, and move the `waitlist` table there.
- **Supabase sign-ups (D19).** Keep "Allow new users to sign up" off until launch.
- **Review eligibility.** The PRD requires 7 days of shared team membership before a review, which may block most real hackathon teams. Decide before Module 10.
- **Team invites at launch.** PRD section 6 includes invites in the launch flow, but TEAM-8 is marked P1. This plan includes invites in Module 7.
- **One team per hackathon (TEAM-10).** Replaced by D29's limit of 3 active teams led per student; hackathons are typed text, so there is nothing to enforce it against.
