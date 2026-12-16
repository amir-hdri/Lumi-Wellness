# Lumi Wellness

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Turborepo](https://img.shields.io/badge/Monorepo-Turborepo-EF4444?logo=turborepo&logoColor=white)](https://turbo.build/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

A full-stack gym management platform: member, coach, and admin portals with
membership plans, training programs, goals, check-ins (incl. staff QR check-in),
payments, in-app messaging, notifications, and analytics dashboards. Persian
(RTL) UI, mobile-first, Jalali dates.

The repository and the project are named **Lumi-Wellness** (`Lumi Wellness` in
the UI, the manifest and the metadata). The deployed domain (`gymapp.ir`) and
the seeded account domain (`@gymapp.ir`) are still the old name — they are
infrastructure, not product naming, and changing them means a DNS/mail cutover.

## Architecture

```
┌────────────────────────────────────────────────────────┐
│  apps/web — Next.js 16 (App Router) + React 19         │
│  ├── /athlete    member portal (role: athlete)         │
│  ├── /coach      coach portal (role: coach)            │
│  ├── /admin      admin portal (role: admin/receptionist)│
│  └── /auth       login · register · onboarding ·       │
│                   forgot/reset password                │
├────────────────────────────────────────────────────────┤
│  backend — FastAPI + SQLAlchemy + SQLite               │
│  REST API under /api/v1 — ~100 paths, 96 operations    │
│  JWT auth · role enforcement · QR check-in · SMTP mail │
├────────────────────────────────────────────────────────┤
│  packages/ — shared workspaces (reserved)              │
│  turbo.json — Turborepo pipeline                       │
└────────────────────────────────────────────────────────┘
```

### Backend

- **FastAPI** + SQLAlchemy ORM + SQLite (dev), pydantic-settings for config
- **Models:** User, Branch, MembershipPlan, Membership, Exercise,
  TrainingProgram, ProgramExercise, Goal, CheckIn, Payment, Notification,
  Conversation, Message
- **Auth:** JWT access/refresh tokens (PyJWT), bcrypt hashing,
  `require_roles()` dependency; staff-only check-in — the member's QR is a
  short-lived HMAC code (`GET /check-ins/qr/code`), and the desk resolves a
  typed national code, phone or email (`POST /check-ins/desk/lookup`); ownership
  checks on dashboards
- **Routers:** auth, users, branches, membership-plans, memberships, exercises,
  training-programs, goals, check-ins, payments, dashboard (incl. analytics),
  notifications, messages, readiness
- Extra endpoints beyond plain CRUD: role update, check-in void, membership
  renew, readiness history, QR check-in, broadcast, deduct-session
- Schema is created with `Base.metadata.create_all` — there are **Alembic migrations** in `backend/migrations`. Apply `python -m alembic upgrade head` before starting an existing database.
- Password reset mail is delivered over SMTP when `SMTP_HOST`/`SMTP_FROM` are
  set; otherwise production answers 503 and non-prod returns `devToken`.
- Interactive docs at `/docs` (Swagger UI)

### Frontend

- **Next.js 16 App Router**, React 19, Tailwind CSS 4 (CSS-first `@theme`, no
  `tailwind.config.js`), TypeScript 5.9
- **Data layer:** React Query hooks (`src/hooks/use-api.ts`) over a lazily
  imported `mock-service` (fetched only when `NEXT_PUBLIC_USE_MOCKS=true`) and a
  lazy axios facade (`src/lib/api.ts` → dynamic `import("./api-client")`), so
  `axios` stays out of the critical chain of public routes
- **Auth:** the browser session is two httpOnly cookies set by the same-origin
  bridge (`src/app/api/v1/[...path]/route.ts` → `app/api/v1/<path>` on the
  backend) — the access and refresh tokens never reach browser JS, and the only
  value in storage is a `{id, role, firstName, lastName, branchId, status}` hint
  that is never trusted for authorisation. `RequireAuth` guards every portal;
  the marketing page (`/`) is intentionally *not* gated on auth state so the
  hero paints with the first paint
- **UI:** Radix UI primitives, framer-motion, lucide-react, recharts (behind
  `React.lazy` with a fixed-height skeleton, so charts cost no layout shift),
  sonner toasts, react-hook-form + **zod 4**
- **Activity capsule chart:** the member's own weekly volume is a bespoke SVG
  component (`components/twilight/CapsuleChart.tsx`) — capsules on a visible
  `--muted` track over the last 7 **active** days (days with a session), scaled
  against the busiest day in that window
- **Visual language:** calm and warm rather than dashboard-bright — warm
  near-black surfaces, hairline borders instead of shadows, generous rounding,
  large light-weight numerals. Two accents with two jobs: `--primary` (sand in
  dark, bronze in light) is interface furniture, `--blush` (soft pastel pink)
  marks the member's own data — streaks, goal progress, activity rings. Dark is
  the canonical theme. All raw colour values live in `src/app/globals.css`;
  `docs/DESIGN_SYSTEM.md` is the binding spec.
- **ESLint 10 flat config** (`eslint.config.js`)

## Quick start

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate          # macOS/Linux
pip install -r requirements.txt
export SECRET_KEY="change-me"
uvicorn app.main:app --reload --port 8000
```

API docs at http://localhost:8000/docs

The database is seeded on first start (2 branches, 3 coaches, 8 athletes, plans,
programs, check-in history, payments). Seeded passwords come from the
`SEED_*_PASSWORD` environment variables; the defaults below are dev-only and the
app logs a warning when it falls back to them.

| Account | Role | Default password | Override with |
| --- | --- | --- | --- |
| `admin@gymapp.ir` | admin | `admin123` | `SEED_ADMIN_PASSWORD` |
| `reception@gymapp.ir` | receptionist | `reception123` | `SEED_RECEPTIONIST_PASSWORD` |
| `coach1@gymapp.ir` … `coach3@` | coach | `coach123` | `SEED_COACH_PASSWORD` |
| `athlete1@gymapp.ir` … `athlete8@` | athlete | `athlete123` | `SEED_ATHLETE_PASSWORD` |

### Frontend

```bash
npm install
npm run dev          # starts the apps/web workspace
```

Set `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:8000`) in
`apps/web/.env.local`.

To run the UI with no backend at all, set `NEXT_PUBLIC_USE_MOCKS=true`. The mock
layer is a complete in-memory implementation of every client method — including
messaging and the analytics series — so the whole app is navigable offline. Mock
accounts mirror the seed addresses above; the mock password for every one of them
is `Lumi1234`.

## Scripts

| Command | Location | Description |
| --- | --- | --- |
| `npm run dev` | root | Start frontend dev server |
| `npm run build` | root | Build all workspaces |
| `npm run type-check` | root / `apps/web` | TypeScript check |
| `npm run lint` | `apps/web` | ESLint |
| `npm run test --workspace=apps/web` | root | Vitest (unit) |
| `npx playwright test` | `apps/web` | Playwright (end-to-end) — see caveat below |
| `./venv/bin/python -m pytest tests -q` | `backend` | pytest (contract + RBAC) |

The backend tests need the venv's interpreter: the suite imports `fastapi`, which
a system `python3` will not have.

## Roles

| Role | Portal | Capabilities |
| --- | --- | --- |
| `athlete` | `/athlete` | workouts, goals, check-in, membership, payments, messages |
| `coach` | `/coach` | athletes, exercises, programs, templates, messages |
| `admin` / `receptionist` | `/admin` | members, coaches, plans, payments, analytics, notifications, settings |

Portals are protected client-side (`RequireAuth`); the backend enforces roles on
staff endpoints. Self-registration always produces an `athlete` — a `role` in the
request body is ignored. Create staff accounts through the seed or
`POST /api/v1/users` as an admin.

## Performance

Measured with Lighthouse 12 (mobile default throttling) against a production
build:

| Metric | Baseline | Current |
| --- | ---: | ---: |
| Performance score | 85 | **91–92** |
| Accessibility | 96 | **100** |
| Speed Index | 6.0 s | **0.9–1.2 s** |
| LCP element render delay | 3,921 ms | **126 ms** |
| LCP (simulated Moto G4) | 3.46 s | **3.3 s** |
| Color-contrast audit | fail | pass |
| Desktop Performance | 100 | 100 |

Full methodology, fix log (P0/P1/P2) and the measured roadmap for reaching 95+:
[`docs/PERFORMANCE_AUDIT.md`](docs/PERFORMANCE_AUDIT.md).

## Deployment

### Vercel — frontend

`apps/web/vercel.json` pins the framework preset and the build command; the
remaining settings live in the dashboard (Project → Settings → Build &
Deployment):

| Setting | Value |
| --- | --- |
| Root Directory | `apps/web` |
| Framework Preset | Next.js |
| Build Command | `cd ../.. && npm run build --workspace=apps/web` (from `vercel.json`) |
| Install Command | auto-detected — npm workspaces are installed from the repo root |
| Node.js | 22+ (`engines.node` in the root `package.json`) |

Environment variables (Project → Settings → Environment Variables — set them for
Production *and* Preview):

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | the deployed API origin, e.g. `https://api.gymapp.ir` |
| `NEXT_PUBLIC_APP_URL` | the frontend origin, e.g. `https://gymapp.ir` |
| `NEXT_PUBLIC_USE_MOCKS` | unset (or `false`) — the mock layer is dev-only |

`NEXT_PUBLIC_*` values are inlined into the bundle at build time, so changing
one requires a rebuild. The build fails on purpose when `NEXT_PUBLIC_USE_MOCKS`
is `true`, or when `NEXT_PUBLIC_API_URL` or `NEXT_PUBLIC_APP_URL` is missing, is not an HTTPS origin, or points at loopback. Credentials, paths (including `/api/v1`), queries, fragments and surrounding whitespace are rejected
(`apps/web/config/deploy-env.mjs`) — a mock or localhost build must never
reach production. Share metadata uses that frontend origin and a PNG image.

Before first production startup, follow [the deployment runbook](docs/DEPLOYMENT_RUNBOOK.md): migrate a persistent database, create a real administrator with `python -m app.bootstrap_admin`, and verify `/ready`. `/health` checks process liveness; `/ready` checks database connectivity and the current migration revision. Demo seeds never run in production. The current backend rate limiter is process-local, so this release supports one backend process/replica with persistent SQLite storage; horizontal scaling needs a shared limiter and separately verified database migration.

The API is a separate project and has to allow the frontend origins:
`CORS_ORIGINS=https://gymapp.ir,https://www.gymapp.ir`. Preview deployments get
a new hostname on every push, so add
`CORS_ALLOW_ORIGIN_REGEX=^https://<project>-.*\.vercel\.app$` to the API
environment. Name the Vercel project `lumi-wellness` to match the repository;
while old preview hostnames are still alive, accept both prefixes:
`^https://(lumi-wellness|gym-app)-.*\.vercel\.app$`.

### Docker — frontend

```bash
docker build -f apps/web/Dockerfile \
  --build-arg NEXT_PUBLIC_API_URL=https://api.gymapp.ir \
  --build-arg NEXT_PUBLIC_APP_URL=https://gymapp.ir \
  -t lumi-web .
docker run -p 3000:3000 lumi-web
```

The image runs on Node 22, health-checks `GET /health`, and requires HTTPS
origins by default. A self-host that is only reachable over plain HTTP has to
opt in explicitly with `--build-arg ALLOW_HTTP_DEPLOY=true` — the build guard
treats a plaintext origin as a deliberate decision, never a fallback.

The image is a Next.js `standalone` build and the API origin is baked in at
build time, for the same reason as on Vercel. `.dockerignore` keeps
`.env.local`, `node_modules` and `.next` out of the build context — the dev
`.env.local` points at the mock layer and would otherwise be compiled into the
image.

## Known limitations

- **The browser session is httpOnly cookies, not a stored token.** The Next.js
  route handler at `/api/v1/[...path]` forwards the call to the API and keeps
  the access/refresh pair in `httpOnly` cookies (`__Host-lumi-access` /
  `__Host-lumi-refresh` on HTTPS; `lumi-access` / `lumi-refresh` on plain
  http loopback). A mutation must carry the same-origin `X-Lumi-Browser: 1`
  header and an exact `Origin`, which is the CSRF guard; a cross-site read is
  refused by `Sec-Fetch-Site`. Pages that call `/api/v1/*` are dynamic
  (server-rendered per request) because the CSP is built with a fresh nonce.
  `NEXT_PUBLIC_API_URL` is still the origin the bridge forwards to and what
  `next build` bakes in — the browser never talks to it directly.
- **The member QR is signed and expires after two minutes.**
  `GET /check-ins/qr/code` (athlete only) returns a `lumi:<userId>:<unix>:<hmac>`
  code plus `expiresAt`, `Cache-Control: no-store`. `POST /check-ins/qr/check-in`
  refuses a raw user id or a tampered/expired code with 400 — a screenshot
  dies within minutes instead of checking someone in forever. The reception
  desk types an identifier instead (`POST /check-ins/desk/lookup` /
  `desk/check-in`: id, national code, phone or email) and gets the member id.
- **Ledger totals are aggregated in SQL.** `GET /payments/summary` (staff)
  returns `completedTotal`, `pendingTotal`, `totalAmount` and `count`; the
  payments directory asks for one server page (`page`, `page_size`, `status`,
  `method`) instead of downloading the whole ledger to sum and page it in the
  browser. `GET /check-ins?open_only=true` is the same idea for the desk's
  open sessions.
- **Signing out revokes the whole account.** `POST /auth/logout` takes the
  refresh token being dropped and bumps the account's `token_version`, so every
  access/refresh token issued before it stops validating (one logout signs the
  account out on every device — the header menu says «خروج از همه دستگاه‌ها»).
  It only bumps when the presented token still matches the session stamp, so a
  stale token cannot sign the owner out. A logout sent without a token is a
  no-op.
- **Login throttling has two ceilings.** Per-IP (`LOGIN_RATE_LIMIT`, default 5
  per minute, plus `TRUST_PROXY` for `X-Forwarded-For`) and per-account
  (`LOGIN_RATE_LIMIT_ACCOUNT`, default 15 per minute, keyed on the typed
  identifier so many addresses cannot spray one account). The store is
  in-process — a multi-replica deployment needs a shared store — and its
  buckets are swept periodically, not only for the identifier being checked.
- **Deleting an account with history is refused (409).** Accounts with payments,
  training programs or messages must be deactivated (`PATCH /users/{id}/status`)
  instead, so the financial and shared records keep their owner.
- **Password reset needs SMTP env to work in production.**
  `POST /api/v1/auth/forgot-password` sends a Persian reset mail when
  `SMTP_HOST`/`SMTP_FROM` are configured (SSL or STARTTLS, optional login).
  Outside production the response also carries the token as `devToken`;
  in production without SMTP the endpoint answers 503. Tokens are
  single-use, 30-minute, SHA-256 stored, rate-limited, and pruned.
- **Database migrations:** use `cd backend && python -m alembic upgrade head` before running an updated backend. Migration `0003` adds renewal request/approval timestamps without deleting membership data.
- **Browser verification:** Playwright is a pinned development dependency in the lockfile. CI runs both the mock suite and the real FastAPI suite against an isolated SQLite database; screenshots and failure traces are uploaded as evidence.
- **Fonts are self-hosted.** `app/layout.tsx` loads Estedad (UI),
  Bodoni Moda + Montserrat (LUMI WELLNESS wordmark) and Vazirmatn
  (fallback) from `src/app/fonts/` via `next/font/local` — builds work
  fully offline.

Every intentional divergence between the implementation and the coordination
spec is recorded under `## Deviations` in
[`docs/API_CONTRACT_V2.md`](docs/API_CONTRACT_V2.md).

## Environment Variables

| Variable | Where | Default |
| --- | --- | --- |
| `SECRET_KEY` | backend | — (required) |
| `DATABASE_URL` | backend | `sqlite:///./gymapp.db` |
| `ENVIRONMENT` | backend | `development` (`production` suppresses `devToken`) |
| `SEED_DEMO_DATA` | backend | `false` (seeds only inside tests, or when set to `true`) |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USERNAME` / `SMTP_PASSWORD` / `SMTP_FROM` / `SMTP_STARTTLS` / `SMTP_SSL` | backend | unset (password-reset mail) |
| `FRONTEND_URL` | backend | reset-link base URL |
| `TRUST_PROXY` | backend | `false` (honor `X-Forwarded-For` for rate limiting) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | backend | 30 |
| `REFRESH_TOKEN_EXPIRE_DAYS` | backend | 7 |
| `LOGIN_RATE_LIMIT` | backend | `5` — per-IP login attempts per minute |
| `LOGIN_RATE_LIMIT_ACCOUNT` | backend | `15` — per-account attempts per minute (keyed on the typed identifier) |
| `SEED_ADMIN_PASSWORD` | backend | `admin123` |
| `SEED_RECEPTIONIST_PASSWORD` | backend | `reception123` |
| `SEED_COACH_PASSWORD` | backend | `coach123` |
| `SEED_ATHLETE_PASSWORD` | backend | `athlete123` |
| `NEXT_PUBLIC_API_URL` | apps/web | `http://localhost:8000` |
| `NEXT_PUBLIC_USE_MOCKS` | apps/web | unset (real API) |
| `NEXT_PUBLIC_APP_URL` | apps/web | `https://gymapp.ir` (metadata base) |
| `API_INTERNAL_URL` | apps/web | origin the `/api/v1` bridge forwards to (falls back to `NEXT_PUBLIC_API_URL`) |
| `BROWSER_SESSION_ORIGIN` | apps/web | exact `Origin` the bridge accepts for mutations (default: the request `Host` over its own scheme) |
| `API_FORWARD_CLIENT_IP` | apps/web | unset — `true` forwards `X-Forwarded-For` to the API (pair it with `TRUST_PROXY`) |
| `CORS_ORIGINS` | backend | `http://localhost:3000` (comma-separated allow-list) |
| `CORS_ALLOW_ORIGIN_REGEX` | backend | unset (regex for Vercel preview origins) |

See `FINAL_REPORT.md` for the full engineering audit, bug fixes, and known gaps,
`docs/API_CONTRACT_V2.md` for the API contract and its deviations, and
`docs/PERFORMANCE_AUDIT.md` for the performance/accessibility audit.


### Membership renewal approval

Athletes submit `POST /api/v1/memberships/{id}/renewal-request` for their own
membership. This records a pending request and notifies active managers; it does
not extend dates or change sessions. Only an `admin` can approve a new term via
`POST /api/v1/memberships/{id}/renew`. The member page shows the pending request,
and the manager can review it from received notifications and the member detail
page. Approval records the manager id and timestamp; payment reconciliation is
still a separate staff action.

See [the full-stack audit](docs/FULLSTACK_AUDIT_2026-11-06.md) for current evidence
and deployment prerequisites.

### Management and coach operations

Managers can create and edit member/coach accounts, assign and freeze membership,
review renewal requests, reconcile all five payment statuses, and download a
text receipt or print one. Settings includes admin/reception accounts, including
accounts promoted from another directory. Staff creation and changes to other
staff accounts require admin access; reception can create and manage athletes,
and a coach can create athletes in their own branch. Account creation stores the
initial password atomically, and identity validation rejects null required
fields, invalid login emails/statuses and missing branches.

Adding an athlete may also file their first membership term in the same step:
pick a plan (optional — an account with no term can be created and enrolled
later), the membership date and a 1/3/6/12-month period. The end date is derived
from the period, and the amount, discount and sessions come from the plan itself;
`POST /memberships` then files it under the athlete's branch. A rejected term
reports its own message and leaves the account in place for a retry from the
profile.

Coaches use saved exercises, programs, templates, goals and conversations.
Program drafts support all seven days and save exercise prescriptions through
the existing API. Clones omit workout completion history. Unsupported profile
fields are not presented as persisted settings.
