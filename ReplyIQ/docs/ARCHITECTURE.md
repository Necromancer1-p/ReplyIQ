# System Architecture: ReplyIQ

## 1. System Overview
**ReplyIQ** is a multi-tenant, AI-powered customer support aggregator for MSMEs. It ingests customer messages from multiple channels (live Website Chat widget plus WhatsApp and Instagram webhook simulators in the MVP), normalizes them into a unified per-tenant inbox, retrieves relevant store knowledge via PostgreSQL Hybrid Search (`pgvector` + `tsvector`), and generates grounded, structured responses using **Google Gemini**. When confidence is low or escalation rules trigger, threads automatically flip to `NEEDS_HUMAN` so the business owner can take over with one click and reply personally in real time.

---

## 2. Architecture Pattern

**Pattern:**  
Modular Monolith (`backend/` API + real-time server, `frontend/` Next.js web app)

**Reason:**  
- **Fast MVP iteration:** Single backend deployment avoids distributed tracing, network hops, and service-discovery overhead while keeping clear module boundaries (`auth`, `tenants`, `kb`, `channels`, `ai`, `inbox`).
- **Strong transactional consistency:** Thread state transitions (`AI_ACTIVE` → `NEEDS_HUMAN` → `HUMAN_ACTIVE` → `RESOLVED`) and message persistence happen atomically in one PostgreSQL database.
- **Easy future extraction:** Because AI orchestration, channel adapters, and KB retrieval are isolated into dedicated services, any module can later be extracted into a worker or microservice if load grows.

---

## 3. Technology Stack

**Frontend:**  
Next.js (App Router, TypeScript), Tailwind CSS, Lucide Icons (`lucide-react`), Socket.IO Client

**Backend:**  
Node.js, Express, Socket.IO (real-time inbox & telemetry push)

**Database:**  
PostgreSQL with `pgvector` extension (semantic vector search) + built-in `tsvector` / GIN index (keyword full-text search)

**Authentication:**  
JWT (signed access tokens) + `bcrypt` password hashing (single-owner login per tenant for MVP)

**Storage:**  
PostgreSQL (stores Knowledge Base entries, embeddings, threads, messages, and channel configs; no external object storage required for MVP)

**Hosting:**  
Frontend: Netlify · Backend: Railway / Render / Fly.io · Database: Managed PostgreSQL with `pgvector` (e.g., Neon or Supabase)

**Payments:**  
Not included in MVP (deferred to post-MVP SaaS billing)

**Email:**  
Not included in MVP (single-owner login; team invite emails deferred to post-MVP)

**Analytics:**  
Built-in Live Queue Telemetry (real-time PostgreSQL aggregations pushed via Socket.IO)

**Other Services:**  
- **Google Gemini API (`@google/genai`):** `gemini-3.5-flash-lite` (with automatic `gemini-3.5-flash` fallback for Structured JSON Outputs) and `gemini-embedding-001` (`768`-dim Knowledge Base embeddings)

---

## 4. System Components

### Frontend (`ReplyIQ/frontend`)
**Responsibilities:**
- Render the 3-pane Operational Intelligence dashboard (Sidebar, Unified Thread Queue, Conversation & Takeover Pane) with Light (`Nordic Mist`) and Dark (`Soft Midnight`) theme support.
- Display Live Queue Telemetry (`Open`, `AI Handling`, `Needs Human`) and update via Socket.IO events.
- Provide Knowledge Base CRUD UI, Channel & Webhook Simulator UI, and the embeddable/previewable Website Chat widget.
- Enforce client-side form validation and manage auth session state.

### Backend (`ReplyIQ/backend`)
**Responsibilities:**
- Authenticate business owners and attach `tenant_id` context to every protected request and WebSocket room.
- Expose REST endpoints for Auth, Knowledge Base, Inbox Threads/Messages, Telemetry, and Channel Webhooks/Simulators.
- Run the **Channel Ingestion Pipeline** (deduplicate inbound messages, normalize channel payloads, upsert customer threads).
- Run the **AI Auto-Pilot Orchestrator** (check `AI_ACTIVE` status, execute Hybrid Search, call Google Gemini with Structured Outputs, enforce `NEEDS_HUMAN` escalation rules, dispatch replies).
- Emit real-time Socket.IO events (`message:new`, `thread:updated`, `telemetry:updated`) scoped to `tenant:<tenant_id>`.

### Database (PostgreSQL + `pgvector`)
**Responsibilities:**
- Persist isolated multi-tenant data (`tenants`, `users`, `kb_entries`, `threads`, `messages`, `channel_configs`) with `tenant_id` foreign keys and indexes.
- Execute Hybrid Search combining `pgvector` cosine distance and `tsvector` `ts_rank` via Reciprocal Rank Fusion (RRF), strictly filtered by `tenant_id`.
- Maintain thread state integrity and provide fast aggregation queries for Live Queue Telemetry.

---

## 5. Architecture Diagram

```mermaid
flowchart TD
    Customer["End Customer (Web Widget / WhatsApp & IG Simulators)"]
    Owner["Business Owner (Next.js Dashboard)"]

    subgraph Frontend["Frontend (Next.js + Socket.IO Client)"]
        UI["Unified Inbox & KB UI"]
        Widget["Website Chat Widget"]
    end

    subgraph Backend["Backend (Node.js + Express + Socket.IO)"]
        API["REST API & Auth Middleware"]
        ChannelSvc["Channel Adapter & Simulator"]
        InboxSvc["Inbox & Takeover Service"]
        KBSvc["Knowledge Base & Hybrid Search"]
        AISvc["AI Auto-Pilot Orchestrator"]
        RT["Socket.IO Room Emitter (tenant_id)"]
    end

    DB["PostgreSQL (pgvector + tsvector)"]
    Gemini["Google Gemini API (Flash + Embeddings)"]

    Customer --> Widget
    Customer --> ChannelSvc
    Owner --> UI
    UI <--> API
    UI <--> RT
    Widget <--> ChannelSvc
    API --> InboxSvc
    API --> KBSvc
    ChannelSvc --> InboxSvc
    InboxSvc --> AISvc
    AISvc --> KBSvc
    AISvc <--> Gemini
    KBSvc <--> Gemini
    KBSvc <--> DB
    InboxSvc <--> DB
    InboxSvc --> RT
```

---

## 6. Data Flow

### Inbound Message → AI Auto-Pilot / Escalation Flow
1. Customer sends a message from the Website Chat widget or WhatsApp/Instagram simulator.
2. Backend channel endpoint validates the payload, resolves `tenant_id`, and deduplicates by `external_message_id`.
3. Inbox Service upserts the thread, inserts the customer message into `messages`, and emits `message:new` + `telemetry:updated` to the tenant's Socket.IO room.
4. Inbox Service checks `thread.status`:
   - If `HUMAN_ACTIVE`, AI is skipped (human is in control).
   - If `AI_ACTIVE` (or `RESOLVED` reopened by customer), AI Auto-Pilot Orchestrator runs.
5. Hybrid Search Service queries `kb_entries` for that `tenant_id` using both `pgvector` similarity and `tsvector` keyword matching, merging top results with RRF.
6. AI Orchestrator calls Google Gemini (`gemini-3.5-flash-lite` / `gemini-3.5-flash` fallback) with the system prompt, retrieved KB chunks, and recent thread messages, requesting a strict JSON schema: `{ reply, confidence, needs_human, escalation_reason }`.
7. If `needs_human === true` or `confidence < 0.75`, thread status updates to `NEEDS_HUMAN` with `escalation_reason`; otherwise, AI reply is saved to `messages` and dispatched back to the originating channel.
8. Socket.IO pushes the updated thread and telemetry counts to the owner's dashboard in real time.

---

## 7. Project Structure

```text
ReplyIQ/
├── PRD.md
├── DESIGN_SYSTEM.md
├── UX_FLOWS.md
├── ARCHITECTURE.md
├── backend/
│   ├── src/
│   │   ├── config/          # Env vars, DB pool, Gemini client
│   │   ├── middleware/      # JWT auth, tenant isolation, error handler
│   │   ├── modules/
│   │   │   ├── auth/        # Signup, login, owner session
│   │   │   ├── kb/          # KB CRUD, embedding generation, hybrid search
│   │   │   ├── channels/    # Web widget, WhatsApp & IG mock/webhook adapters
│   │   │   ├── inbox/       # Threads, messages, manual override, telemetry
│   │   │   └── ai/          # Gemini structured output & escalation rules
│   │   ├── realtime/        # Socket.IO server & tenant room helpers
│   │   ├── db/              # SQL schema/migrations & seed scripts
│   │   └── server.js        # App bootstrap (Express + HTTP + Socket.IO)
│   └── package.json
└── frontend/
    ├── src/
    │   ├── app/             # Next.js App Router pages (/ landing hero, /login, /signup, /inbox, /kb, /channels, /settings, /widget/[widgetKey])
    │   ├── components/      # HeroPreview, Inbox list, Chat pane, Telemetry bar, KB modal, Theme toggle
    │   ├── hooks/           # useSocket, useAuth, useThreads
    │   ├── services/        # Typed API client wrappers
    │   ├── types/           # Shared TypeScript interfaces
    │   └── lib/             # Formatting & UI helpers
    └── package.json
```

---

## 8. Dependency Rules

- **Frontend components must never access the database or call Gemini directly**; all data and AI operations go through the Backend REST API or Socket.IO.
- **Every database query on tenant-owned tables (`kb_entries`, `threads`, `messages`, `channel_configs`) must require `tenant_id`** from the authenticated JWT or verified channel token—never trust a `tenant_id` from the request body on protected routes.
- **Channel adapters (`whatsapp`, `instagram`, `web`) must normalize into a single internal message contract** so the Inbox and AI services remain channel-agnostic.
- **AI Orchestrator must check the latest `thread.status` right before dispatching an AI reply** to prevent race conditions if the owner clicked **Override / Take Over** mid-generation.
- **Route handlers/controllers must stay thin**—business logic, DB queries, and external API calls belong in module services.

---

## 9. Key Technical Decisions

**Decision:** PostgreSQL Hybrid Search (`pgvector` + `tsvector` with RRF) instead of a dedicated vector database.  
**Context:** MSMEs need both exact matching (SKUs, sizes, prices, city names) and semantic matching (paraphrased questions) with strict `tenant_id` isolation and minimal infrastructure cost.  
**Alternatives:** Pinecone, Qdrant, or pure keyword search.  
**Reason:** Keeping vectors and full-text indexes inside PostgreSQL eliminates extra hosting costs, avoids syncing two databases, and guarantees `WHERE tenant_id = $1` isolation at the query level.

**Decision:** Google Gemini (`gemini-3.5-flash-lite` with `gemini-3.5-flash` fallback) with Structured JSON Outputs.  
**Context:** ReplyIQ needs sub-5-second responses, low per-message cost, and deterministic escalation signals (`needs_human`, `confidence`, `escalation_reason`).  
**Alternatives:** OpenAI GPT-4o-mini, self-hosted open-weight models, or separate classifier + generator calls.  
**Reason:** A single Gemini structured-output call returns both the grounded reply and the escalation decision in one low-latency, low-cost request.

**Decision:** Mock/Webhook Simulators for WhatsApp & Instagram + Live Website Chat Widget for MVP.  
**Context:** Meta Business verification and BSP approvals can block early development and demos.  
**Alternatives:** Waiting for live Meta Cloud API / Twilio approval before building the inbox.  
**Reason:** Normalizing channel adapters behind a clean interface lets us demo and test all three channels immediately while making real Meta/Twilio integration a drop-in adapter swap later.

---

## 10. Performance Considerations

- **Sub-5-Second AI Response Target:** Keep retrieved KB context concise (top 5–8 chunks) and use `gemini-2.5-flash` so end-to-end AI reply latency stays within 1–3 seconds.
- **Indexed Hybrid Search & Telemetry:** Create GIN index on `kb_entries.search_vector`, HNSW/IVFFlat index on `kb_entries.embedding`, and composite index on `threads (tenant_id, status, updated_at DESC)` for instant inbox sorting and telemetry counts.
- **Real-Time Push Over Polling:** Use Socket.IO tenant rooms so new messages and telemetry updates render immediately without polling overhead.

---

## 11. Scalability Considerations

- **Multi-Tenant Partitioning Ready:** All core tables carry `tenant_id` as the leading index key, making future read-replicas or tenant sharding straightforward.
- **Stateless REST API + Sticky/Redis-Backed WebSockets:** Express routes are stateless (JWT-based); Socket.IO can scale horizontally by adding a Redis adapter (`@socket.io/redis-adapter`) when running multiple backend instances.
- **Async Channel/AI Queue:** If inbound webhook volume spikes, the AI Orchestrator can be moved behind a lightweight job queue (e.g., BullMQ + Redis) without changing frontend or channel contracts.

---

## 12. Failure Scenarios

- **Database is unavailable:**  
  Backend health check (`/health`) returns `503`. API requests return `503 Service Unavailable` without leaking stack traces; frontend displays an inline retry banner.
- **Google Gemini API times out or returns an error:**  
  AI Orchestrator catches the timeout/error, **does not send a partial or hallucinated reply**, automatically sets the thread to `NEEDS_HUMAN` (`escalation_reason: "AI service temporarily unavailable"`), and notifies the owner via Socket.IO.
- **Authentication fails (expired/invalid JWT):**  
  Protected endpoints return `401 Unauthorized`; frontend clears stale session state and redirects the owner to `/login` with a clear session-expired notice.
- **Outbound channel delivery fails:**  
  Message is saved with `delivery_status: 'FAILED'`; UI highlights the message in `Error` red with a one-click **Retry** action.
- **Socket.IO connection drops:**  
  Client automatically attempts reconnection with exponential backoff while showing a non-blocking *"Reconnecting..."* indicator and falling back to manual/on-focus refresh.
