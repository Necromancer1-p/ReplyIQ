# ReplyIQ

**ReplyIQ** is a multi-tenant, AI-powered customer support aggregator for small and medium businesses (MSMEs) and online shops. It unifies Website Chat, WhatsApp, and Instagram DMs into a single Operational Intelligence inbox, answers routine queries 24/7 using **Google Gemini** grounded in each shop's Knowledge Base, and enables one-click **Human Takeover** whenever judgment is needed.

---

## Key Features

- **Unified Multi-Channel Inbox:** Consolidates Website Chat, WhatsApp, and Instagram DMs (via webhook/simulators in MVP) into one real-time queue.
- **Knowledge-Grounded AI Auto-Pilot:** Uses **PostgreSQL Hybrid Search** (`pgvector` + `tsvector` with Reciprocal Rank Fusion) and **Google Gemini** (`gemini-2.5-flash` Structured Outputs) to answer FAQs, pricing, and shipping questions accurately.
- **Seamless Human Takeover (`NEEDS_HUMAN` / `HUMAN_ACTIVE`):** Automatically escalates low-confidence queries (`confidence < 0.75`), refunds/missing orders, negative sentiment, or explicit requests for a human. Owners can click **Override / Take Over** to pause AI and reply personally, or **Resume AI** anytime.
- **Multi-Tenant Isolation:** Strict `tenant_id` scoping across API routes, database queries, and Socket.IO rooms.
- **Live Queue Telemetry:** Real-time counts for **Open**, **AI Handling**, and **Needs Human** threads.

---

## Tech Stack

- **Frontend:** Next.js (App Router, TypeScript), Tailwind CSS, Lucide Icons, Socket.IO Client *(hosted on Netlify)*
- **Backend:** Node.js, Express, Socket.IO
- **Database:** PostgreSQL 16+ with `pgvector` and `tsvector`
- **AI & Embeddings:** Google Gemini (`gemini-2.5-flash` + Gemini embeddings)
- **Testing:** Vitest, React Testing Library, Supertest, Playwright

---

## Repository Structure

```text
ReplyIQ/
├── docs/        # Source-of-truth product, design, architecture, DB, API, security & test specs
├── frontend/    # Next.js web dashboard & chat widget
└── backend/     # Express + Socket.IO + PostgreSQL + Gemini API server (upcoming)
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

## Getting Started (Frontend)

```bash
cd ReplyIQ/frontend
cp .env.example .env.local
npm install
npm run dev
```

### Validation Commands

```bash
npm test         # Vitest unit tests
npm run lint     # ESLint
npm run typecheck
npm run build    # Production Next.js build
```
