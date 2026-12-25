# AI Coding Agent Instructions: ReplyIQ

## 1. Project Context

**Project:**  
ReplyIQ

**Purpose:**  
ReplyIQ is a multi-tenant, AI-powered customer support aggregator for MSMEs and online shops. It unifies Website Chat, WhatsApp, and Instagram DMs (via simulators in MVP) into a single Operational Intelligence inbox, answers routine queries 24/7 using Google Gemini grounded in each shop's Knowledge Base (PostgreSQL `pgvector` + `tsvector` Hybrid Search), and supports one-click human takeover (`NEEDS_HUMAN` / `HUMAN_ACTIVE`) with live queue telemetry.

**Primary Users:**  
- **MSME / Online Shop Owners** (single-owner login per tenant in MVP)
- **End Customers** (messaging via Website Chat widget or WhatsApp/Instagram simulators)

---

## 2. Source of Truth

Before making significant changes, read the relevant documentation in `ReplyIQ/docs/`:

**Core documentation:**
- `PRD.md` — Product scope, MVP features, escalation rules, non-goals
- `DESIGN_SYSTEM.md` — Light (`Nordic Mist`) & Dark (`Soft Midnight`) palettes, typography, spacing, components
- `UX_FLOWS.md` — Step-by-step user journeys and UI states
- `ARCHITECTURE.md` — Modular Monolith structure, Next.js (Netlify) + Express/Socket.IO + PostgreSQL + Gemini
- `DATABASE.md` — PostgreSQL + `pgvector` schema, constraints, indexes, and seed data
- `API.md` — REST endpoints, Socket.IO events, validation, and error format
- `SECURITY.md` — JWT + `bcrypt` auth, `tenant_id` isolation, secrets, rate limiting, logging rules
- `CODE_STYLE.md` — Naming conventions, folder boundaries, error handling, Prettier/ESLint/TS rules
- `TESTING.md` — Vitest, Supertest, Playwright, coverage priorities, and validation commands

Do not contradict these documents without first identifying the conflict.

---

## 3. General Rules

- Understand existing code before modifying it.
- Reuse existing components, hooks, services, and database utilities.
- Follow `DESIGN_SYSTEM.md` (use theme tokens; never hardcode arbitrary colors).
- Follow `ARCHITECTURE.md` (keep `frontend/` and `backend/` boundaries clean; no direct DB or Gemini calls from frontend).
- Follow `DATABASE.md` (`snake_case` tables/columns, UUID PKs, strict `tenant_id` scoping).
- Follow `SECURITY.md` (never trust client-supplied `tenant_id` on protected routes; never log secrets or PII).
- Follow `CODE_STYLE.md` (naming, thin routes, structured `pino` logging, centralized error handling).
- Do not invent business requirements or add out-of-scope features (e.g., payments, team invites, file uploads in MVP).
- Do not expose private secrets (`DATABASE_URL`, `JWT_SECRET`, `GEMINI_API_KEY`) to `NEXT_PUBLIC_*` or client bundles.
- Avoid unnecessary dependencies and unrelated changes.

---

## 4. Planning

Before implementing a non-trivial task:
1. Inspect relevant documentation (`PRD.md`, `ARCHITECTURE.md`, `DATABASE.md`, etc.).
2. Inspect relevant existing code in `backend/` and `frontend/`.
3. Identify affected files.
4. Identify dependencies.
5. Identify database/API/Socket.IO contract changes.
6. Identify required unit, integration, and E2E tests.
7. Create a concise implementation plan before editing.

---

## 5. Implementation

During implementation:
- Make focused, minimal changes aligned with the current task.
- Reuse established patterns (e.g., `AppError`, `zod` validation middleware, `services/` API wrappers).
- Preserve existing behavior and working tests.
- Enforce `tenant_id` isolation on every query and Socket.IO room.
- Keep code modular, readable, and maintainable.

---

## 6. Validation

After implementation:
1. Run tests (`npm test` in `backend/` and `frontend/`, plus Playwright E2E for critical flows).
2. Run linting (`npm run lint` in `backend/` and `frontend/`).
3. Run type checking (`npx tsc --noEmit` in `frontend/`).
4. Run the production build (`npm run build` in `frontend/`).
5. Review changed files (`git status` / `git diff`).
6. Check for unintended changes, leftover debug logs, or exposed secrets.

---

## 7. Documentation

Update the corresponding `.md` files in `ReplyIQ/` whenever implementation changes:
- Product behavior → `PRD.md` / `UX_FLOWS.md`
- Architecture or hosting → `ARCHITECTURE.md`
- Database schema or indexes → `DATABASE.md`
- Security rules or env vars → `SECURITY.md`
- Coding conventions → `CODE_STYLE.md`
- Test strategy or commands → `TESTING.md`

---

## 8. Conflict Handling

If requirements conflict across documents or with a user request:
- **Do not guess.**
- Identify the exact conflict (citing the relevant files/sections) and ask the user for clarification before proceeding.

---

## 9. Completion Criteria

A task is complete only when:
- Requirements are satisfied and match the source-of-truth docs.
- Tests pass.
- Build succeeds (`frontend` and `backend`).
- Lint and type checks pass.
- No unintended files were changed.
- Security rules (`tenant_id` isolation, secret safety, input validation) are respected.
- Documentation is updated when necessary.
