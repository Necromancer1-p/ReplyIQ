# Testing Guidelines: ReplyIQ

## 1. Testing Goals

**Critical functionality:**
- Multi-tenant authentication (`OWNER` signup/login) and strict `tenant_id` isolation across all REST endpoints, DB queries, and Socket.IO rooms.
- Knowledge Base CRUD and PostgreSQL Hybrid Search (`pgvector` + `tsvector` with RRF).
- Inbound message ingestion & deduplication across Website Chat widget and WhatsApp/Instagram simulators.
- AI Auto-Pilot orchestration (Google Gemini Structured Outputs, `confidence < 0.75` and `NEEDS_HUMAN` escalation rules, and safe fallback on Gemini timeout/error).
- Manual Override (**Take Over**, **Resume AI**, **Mark Resolved**) and race-condition prevention so AI never replies after a human takes over.
- Real-time Unified Inbox and Live Queue Telemetry updates via Socket.IO.

---

## 2. Test Types

### Unit Testing
**Test:**
- Escalation rule evaluation (`confidence < 0.75`, sensitive intents, negative sentiment, explicit human request).
- Reciprocal Rank Fusion (RRF) scoring and KB context formatting helpers.
- Channel payload normalizers (`web`, `whatsapp`, `instagram`) and input validation schemas (`zod`).
- Frontend formatting utilities and key UI components (status badges, telemetry pills, message composer disabled/enabled states).

### Integration Testing
**Test:**
- Express REST APIs (`/api/auth/*`, `/api/kb-entries/*`, `/api/threads/*`, `/api/channels/*`, `/api/telemetry`) with Supertest.
- PostgreSQL + `pgvector` queries (`tenant_id` isolation, duplicate `external_message_id` handling, thread state transitions).
- Authentication & authorization middleware (valid JWT, expired JWT `401`, cross-tenant access rejection `403`/`404`, `widget_key` validation).
- AI Orchestrator integration with mocked Google Gemini responses (grounded reply, escalation trigger, and API timeout fallback).

### End-to-End (E2E) Testing
**Test critical user journeys:**
- Business owner sign up, login, and onboarding landing.
- Adding a Knowledge Base entry and verifying it persists.
- Sending a routine customer message via the Chat Simulator/Widget and seeing the AI Auto-Pilot reply appear in the Unified Inbox.
- Triggering an escalation (`NEEDS_HUMAN`), clicking **Override / Take Over**, sending a manual reply, and marking the thread `RESOLVED`.
- Live Queue Telemetry counter updates (`Open`, `AI Handling`, `Needs Human`).

---

## 3. Testing Tools

**Unit:**  
Vitest (`backend/` and `frontend/`) + React Testing Library (`frontend/`)

**Integration:**  
Vitest + Supertest (`backend/`) against a test PostgreSQL database (with `pgvector`) and mocked Gemini SDK

**E2E:**  
Playwright (running against local `frontend` + `backend` servers)

---

## 4. Test File Structure

```text
ReplyIQ/
├── backend/
│   └── tests/
│       ├── unit/           # Escalation rules, RRF ranking, normalizers, validators
│       └── integration/    # API routes, auth, tenant isolation, DB & mocked Gemini flows
└── frontend/
    └── tests/
        ├── unit/           # Component & hook unit tests
        └── e2e/            # Playwright end-to-end user journeys
```

---

## 5. Critical User Flows

### Flow 1: Routine Query → AI Auto-Pilot Reply
**Steps:**
1. Owner logs in and adds a Knowledge Base entry (*"Blue Cotton Kurta — ₹1,299, ships to Delhi in 3–5 days"*).
2. Customer sends *"Do you ship to Delhi?"* via the Website Chat widget or WhatsApp simulator.
3. Backend runs Hybrid Search, calls Gemini, and saves the grounded AI reply.

**Expected result:**  
Thread stays `AI_ACTIVE`, AI reply appears in both the customer widget/simulator and the Unified Inbox with an `AI` badge, and **AI Handling** telemetry increments.

---

### Flow 2: Escalation → Human Takeover → Manual Reply
**Steps:**
1. Customer sends *"My order #1042 is missing, I want a refund!"*.
2. AI Orchestrator flags the thread as `NEEDS_HUMAN` with an `escalation_reason`.
3. Owner filters by **Needs Human**, opens the thread, and clicks **Override / Take Over**.
4. Owner sends a manual reply and clicks **Mark Resolved**.

**Expected result:**  
AI pauses immediately on escalation/takeover, `SYSTEM` timeline events record the takeover and resolution, customer receives the owner's reply, and telemetry counters update in real time.

---

### Flow 3: Strict Multi-Tenant Isolation
**Steps:**
1. Tenant A creates a KB entry and a customer thread.
2. Tenant B authenticates and attempts to `GET`, `PATCH`, or `DELETE` Tenant A's `kb_entries` or `threads` by ID.

**Expected result:**  
All cross-tenant requests are rejected (`403` or `404`), and Tenant A's KB data never appears in Tenant B's Hybrid Search results.

---

## 6. Coverage

**Target:**  
75%+ on `backend/src/modules/` (practical coverage focused on logic and security rather than chasing 100% on boilerplate).

**Prioritize:**
- Authentication & `tenant_id` isolation
- AI Orchestration, escalation rules, and timeout fallbacks
- Data mutations (KB CRUD, thread status transitions, message deduplication)
- Critical user journeys (E2E)
*(Note: Payments are not part of MVP and are excluded.)*

---

## 7. Commands

**Test:**  
- Backend unit & integration: `cd backend && npm test`
- Frontend unit: `cd frontend && npm test`
- E2E (Playwright): `cd frontend && npm run test:e2e`

**Lint:**  
- `cd backend && npm run lint`
- `cd frontend && npm run lint`

**Build:**  
- `cd backend && npm run build` *(if build step configured, or `npm start` smoke check)*
- `cd frontend && npm run build`

**Type Check:**  
- `cd frontend && npx tsc --noEmit`

---

## 8. Definition of Done

- All unit, integration, and E2E tests pass.
- Production build (`frontend` Next.js build for Netlify) succeeds with zero errors.
- Lint passes across both `backend` and `frontend`.
- Type checking (`tsc --noEmit`) passes with zero errors.
- All critical flows (Auth, KB Hybrid Search, AI Auto-Pilot, `NEEDS_HUMAN` Takeover, Multi-Tenant Isolation) are verified end-to-end.
- No blocking errors or unhandled console/server exceptions.
