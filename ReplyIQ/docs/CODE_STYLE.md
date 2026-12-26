# Code Style & Conventions: ReplyIQ

## 1. General Principles
- Prefer readable, explicit code over clever one-liners.
- Keep functions focused with shallow nesting and early returns.
- Avoid unnecessary abstractions; extract helpers only when logic is genuinely shared.
- Reuse existing UI components, API client helpers, and database utilities.
- Prefer consistency with `ARCHITECTURE.md` and `DATABASE.md` over novelty.

---

## 2. Naming

**Components:**  
`PascalCase` (`TelemetryBar.tsx`, `ThreadListItem.tsx`, `TakeoverBanner.tsx`)

**Functions:**  
`camelCase`, verb-prefixed (`getThreadsByTenant`, `handleTakeover`, `runHybridSearch`)

**Variables:**  
`camelCase` (`activeThreadId`, `aiConfidence`, `isTakingOver`)

**Constants:**  
`UPPER_SNAKE_CASE` (`THREAD_STATUS`, `DEFAULT_CONFIDENCE_THRESHOLD`, `MAX_KB_CHUNKS`)

**Files:**  
- React components: `PascalCase.tsx` (`InboxLayout.tsx`)
- Hooks: `camelCase.ts` prefixed with `use` (`useSocket.ts`, `useAuth.ts`)
- Backend modules/services/utils: `camelCase.js` (`aiOrchestrator.js`, `hybridSearch.js`)
- Next.js App Router special files: lowercase (`page.tsx`, `layout.tsx`, `loading.tsx`)

**Database fields:**  
`snake_case` matching `DATABASE.md` (`tenant_id`, `customer_external_id`, `last_message_at`)

**API routes:**  
`kebab-case` with plural resource nouns (`/api/auth/login`, `/api/kb-entries`, `/api/threads/:id/takeover`, `/api/channels/simulate`)

---

## 3. Folder Structure
Follow the modular structure defined in `ARCHITECTURE.md`:
- **Backend (`ReplyIQ/backend/src/`):**
  - `config/` — environment validation, PostgreSQL pool, Gemini client
  - `middleware/` — JWT auth, `tenant_id` scoping, `zod` validation, centralized error handler
  - `modules/<domain>/` — domain-scoped routes, controllers, and services (`auth`, `kb`, `channels`, `inbox`, `ai`)
  - `realtime/` — Socket.IO setup and `tenant:<tenant_id>` room emitters
  - `db/` — SQL migrations and seed scripts
- **Frontend (`ReplyIQ/frontend/src/`):**
  - `app/` — Next.js App Router pages and layouts only (keep pages thin)
  - `components/` — reusable UI primitives and feature components
  - `hooks/` — client state, auth, and Socket.IO hooks
  - `services/` — typed REST API wrappers (single place for `fetch` calls)
  - `types/` — shared TypeScript interfaces (`Thread`, `Message`, `KbEntry`, `Telemetry`)
  - `lib/` — pure formatting and class-name helpers

---

## 4. Imports
**Rules:**  
- Group imports in order: (1) External packages, (2) Internal aliases (`@/services/...`, `@/components/...`), (3) Relative imports (`./...`), separated by a blank line.
- Use path aliases (`@/*`) in `frontend/` instead of deep relative paths (`../../../`).
- Never import backend modules into frontend or vice versa.
- Remove unused imports before committing.

---

## 5. Components
**Components should:**  
- Have a single responsibility (e.g., `ThreadList` renders the queue; `MessageComposer` handles input & send).
- Use design tokens/CSS variables from `DESIGN_SYSTEM.md` so Light Mode (`Nordic Mist`) and Dark Mode (`Soft Midnight`) work seamlessly.
- Stay purely presentational where possible, delegating API calls to `services/` and real-time state to `hooks/`.
- Avoid duplicating badges, buttons, or modal wrappers—use shared UI primitives.

---

## 6. Functions
**Functions should:**  
- Do one logical thing and stay concise (aim for under 40–50 lines; split complex flows like AI orchestration into clear helper steps).
- Use early returns for guard clauses (e.g., `if (thread.status !== 'AI_ACTIVE') return;`).
- Validate inputs at the boundary (`zod` in routes/services) rather than repeating defensive checks deep inside helpers.

---

## 7. Error Handling
**Use:**  
- `try / catch` in async controllers/services, forwarding errors to Express's centralized error middleware (`next(err)`).
- Typed custom `AppError` classes with explicit HTTP status codes (`400`, `401`, `403`, `404`, `503`) and safe user-facing messages.
- Safe AI fallback: if Gemini fails or times out, catch the error and escalate the thread to `NEEDS_HUMAN` rather than crashing the request.

**Do not:**  
- Swallow errors with empty `catch (err) {}` blocks.
- Return raw database errors, SQL queries, or stack traces in API responses.
- Leave unhandled promise rejections.

---

## 8. Comments
**Comments should explain:**  
- *Why* something exists (e.g., re-checking `thread.status` right before dispatching an AI reply to prevent takeover race conditions).
- Important tradeoffs (e.g., RRF weights in Hybrid Search).
- Non-obvious constraints or external API quirks.

**Avoid:**  
- Comments that simply narrate obvious code (`// increment counter`).
- Commented-out dead code blocks.

---

## 9. Logging
**Use:**  
- **Backend:** Structured JSON logger (`pino` in `backend/`)
- **Frontend:** Structured client logger (`src/lib/logger.ts` in `frontend/`) with explicit `source` origin and automatic redaction of sensitive keys

**Rules:**  
- Include `source` (frontend) or `tenant_id` and `thread_id` (backend) in operational logs when available.
- Log auth events, KB mutations, AI escalations (`NEEDS_HUMAN`), manual takeovers, API failures, and external API errors.
- **Never** log passwords, `password_hash`, `JWT_SECRET`, `GEMINI_API_KEY`, `DATABASE_URL`, `email`, or raw auth headers/tokens (configure redaction).
- Avoid raw `console.log` in production code (use `logger.info` / `logger.warn` / `logger.error`).

---

## 10. Formatting
**Formatter:**  
Prettier (consistent 2-space indentation, single quotes, trailing commas)

**Linter:**  
ESLint (`eslint-config-next` for `frontend/`, standard ESLint rules for `backend/`)

**Type Checking:**  
TypeScript (`tsc --noEmit`) on `frontend/` (no `any` unless explicitly justified)

---

## 11. Do
- Reuse existing patterns, components, and `services/` wrappers.
- Keep changes focused on the task at hand.
- Enforce `tenant_id` scoping on every new backend query and Socket.IO event.
- Remove dead code, unused variables, and temporary debug statements.

---

## 12. Don't
- Create duplicate utilities or parallel API clients.
- Introduce unnecessary npm dependencies when built-in APIs or existing packages suffice.
- Ignore the modular boundaries in `ARCHITECTURE.md` or the schema in `DATABASE.md`.
- Modify unrelated files or refactor working code outside your current task scope.
