# D'LUXE — Agent Instructions

Airport VIP booking platform. Prefer small, focused changes that match existing patterns.

## Layout

| Path | Role |
|------|------|
| `client/` | Next.js 15 public site + admin dashboard |
| `server/` | Express API + MongoDB + Better Auth (primary backend) |

Env files (`client/.env.local`, `features/.env`) are local-only — never commit secrets.

## Stack

- **Auth:** Better Auth on Express (`/api/auth/*`), proxied from Next via rewrites
- **DB:** MongoDB (Mongoose models in `server/src/models`)
- **API:** Express routes under `server/src/routes/`

## Commands

```bash
# Frontend
cd client && npm run dev
cd client && npm run lint
cd client && npm run test:unit

# Express API
cd server && npm run dev
cd server && npm run seed
cd server && npm run test:unit
```

## Conventions

- Match the style of nearby files (JS/JSX).
- Keep API routes under `server/src/routes/`; wire mounts in `server/src/server.js`.
- Client data access: same-origin `/api/*` (Next rewrites → Express) or `client/lib/api.js`.
- Do not invent new auth schemes; use Better Auth (`server/src/auth.js`, `client/lib/auth-client.js`).
- Protect admin mutations with `requireAdmin`; user-owned data with `requireAuth`.
- Admin UI lives under `client/app/admin/`.

## Subagents

| Subagent | When to use |
|----------|-------------|
| `vulnerability-auditor` | Security review of the site, APIs, auth, uploads, or before shipping risky changes |
| `e2e-runner` | Run Playwright smoke tests, verify the site still works after UI/route changes |
| `unit-test-runner` | Run unit tests (Jest/Vitest/node:test) for client/server logic — not Playwright |

Delegate vulnerability work to `.cursor/agents/vulnerability-auditor.md`.
Delegate e2e runs to `.cursor/agents/e2e-runner.md`.
Delegate unit test runs to `.cursor/agents/unit-test-runner.md`.
