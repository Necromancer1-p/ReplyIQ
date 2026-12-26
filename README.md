# ReplyIQ

**ReplyIQ** is a multi-tenant, AI-powered customer support aggregator for small and medium businesses (MSMEs) and online shops. It unifies Website Chat, WhatsApp, and Instagram DMs into a single Operational Intelligence inbox, answers routine queries 24/7 using **Google Gemini** grounded in each shop's Knowledge Base, and enables one-click **Human Takeover** whenever judgment is needed.

---

## Key Features

- **Unified Multi-Channel Inbox:** Consolidates Website Chat, WhatsApp, and Instagram DMs (via webhook/simulators in MVP) into one real-time queue.
- **Knowledge-Grounded AI Auto-Pilot:** Uses **PostgreSQL Hybrid Search** (`pgvector` + `tsvector` with Reciprocal Rank Fusion) and **Google Gemini** (`gemini-3.5-flash-lite` Structured Outputs with automatic `gemini-3.5-flash` fallback) to answer FAQs, pricing, and shipping questions accurately.
- **Seamless Human Takeover (`NEEDS_HUMAN` / `HUMAN_ACTIVE`):** Automatically escalates low-confidence queries (`confidence < 0.75`), refunds/missing orders, negative sentiment, or explicit requests for a human. Owners can click **Override / Take Over** to pause AI and reply personally, or **Resume AI** anytime.
- **Multi-Tenant Isolation:** Strict `tenant_id` scoping across API routes, database queries, and Socket.IO rooms.
- **Live Queue Telemetry:** Real-time counts for **Open**, **AI Handling**, and **Needs Human** threads.

---

## Tech Stack

- **Frontend:** Next.js (App Router, TypeScript), Tailwind CSS, Lucide Icons, Socket.IO Client *(hosted on Netlify)*
- **Backend:** Node.js, Express, Socket.IO
- **Database:** PostgreSQL 16+ with `pgvector` and `tsvector`
- **AI & Embeddings:** Google Gemini (`gemini-3.5-flash-lite` / `gemini-3.5-flash` + `gemini-embedding-001`)
- **Testing:** Vitest, React Testing Library, Supertest, Playwright

---

## Repository Structure

```text
ReplyIQ/
├── docs/        # Source-of-truth product, design, architecture, DB, API, security & test specs
├── frontend/    # Next.js web dashboard & chat widget
└── backend/     # Express + Socket.IO + PostgreSQL + Gemini API server
```

---

## Documentation

All specifications live in [`ReplyIQ/docs/`](./ReplyIQ/docs):

- [`PRD.md`](./ReplyIQ/docs/PRD.md) — Product requirements, MVP scope, and escalation rules
- [`DESIGN_SYSTEM.md`](./ReplyIQ/docs/DESIGN_SYSTEM.md) — Light (*Nordic Mist*) & Dark (*Soft Midnight*) themes, typography, and components
- [`UX_FLOWS.md`](./ReplyIQ/docs/UX_FLOWS.md) — End-to-end user journeys and UI states
- [`ARCHITECTURE.md`](./ReplyIQ/docs/ARCHITECTURE.md) — Modular Monolith architecture and data flows
- [`DATABASE.md`](./ReplyIQ/docs/DATABASE.md) — PostgreSQL + `pgvector` schema, constraints, and indexes
- [`API.md`](./ReplyIQ/docs/API.md) — REST API contracts and Socket.IO events
- [`SECURITY.md`](./ReplyIQ/docs/SECURITY.md) — Auth, multi-tenant isolation, secrets, and rate limiting
- [`CODE_STYLE.md`](./ReplyIQ/docs/CODE_STYLE.md) — Naming, folder conventions, and error handling
- [`TESTING.md`](./ReplyIQ/docs/TESTING.md) — Unit, integration, and E2E testing strategy
- [`AGENTS.md`](./ReplyIQ/docs/AGENTS.md) — AI coding agent guidelines

---

## Getting Started

### 1. Backend (`ReplyIQ/backend`)

```bash
cd ReplyIQ/backend
cp .env.example .env
# Add DATABASE_URL (PostgreSQL with pgvector), JWT_SECRET, and GEMINI_API_KEY to .env
npm install
npm run migrate
npm run seed
npm run dev
```

### 2. Frontend (`ReplyIQ/frontend`)

```bash
cd ReplyIQ/frontend
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000/login` and sign in with the seeded demo workspace (**Aarav's Apparel**):
- **Email:** `owner@aaravs.demo`
- **Password:** `DemoPass123!`

---

## Validation Commands

### Backend
```bash
cd ReplyIQ/backend
npm test         # Vitest unit & Supertest integration tests
npm run lint     # ESLint
```

### Frontend
```bash
cd ReplyIQ/frontend
npm test         # Vitest + React Testing Library unit tests
npm run lint     # ESLint
npm run typecheck
npm run build    # Production Next.js build
```
