# Data Model Specification: ReplyIQ

## 1. Database Engine

**Database:**  
PostgreSQL 16+ with `pgvector` extension (vector similarity) and built-in `tsvector` (full-text search)

**Hosting:**  
Managed PostgreSQL with `pgvector` (Neon or Supabase)

---

## 2. Naming Conventions

**Tables:**  
`snake_case`, plural nouns (e.g., `tenants`, `kb_entries`, `threads`)

**Columns:**  
`snake_case` (e.g., `tenant_id`, `sender_type`, `last_message_at`)

**Primary Keys:**  
`id` (`UUID`, `DEFAULT gen_random_uuid()`)

**Foreign Keys:**  
`<singular_table>_id` (e.g., `tenant_id`, `thread_id`)

**Timestamps:**  
`TIMESTAMPTZ` in UTC (`created_at`, `updated_at`)

---

## 3. Tables

### `tenants`
**Purpose:**  
Represents an isolated business workspace (MSME shop) on ReplyIQ.

**Columns:**
- `id` (`UUID`, PK)
- `name` (`VARCHAR(120)`, NOT NULL)
- `slug` (`VARCHAR(120)`, UNIQUE, NOT NULL)
- `widget_key` (`UUID`, UNIQUE, NOT NULL, `DEFAULT gen_random_uuid()`) — public key for Website Chat widget
- `created_at` (`TIMESTAMPTZ`, NOT NULL, `DEFAULT NOW()`)
- `updated_at` (`TIMESTAMPTZ`, NOT NULL, `DEFAULT NOW()`)

---

### `users`
**Purpose:**  
Stores dashboard authentication accounts (single-owner login per tenant in MVP; ready for multi-agent expansion).

**Columns:**
- `id` (`UUID`, PK)
- `tenant_id` (`UUID`, FK → `tenants.id`, NOT NULL)
- `email` (`VARCHAR(255)`, UNIQUE, NOT NULL)
- `password_hash` (`TEXT`, NOT NULL)
- `name` (`VARCHAR(120)`, NOT NULL)
- `role` (`VARCHAR(32)`, NOT NULL, `DEFAULT 'OWNER'`)
- `created_at` (`TIMESTAMPTZ`, NOT NULL, `DEFAULT NOW()`)
- `updated_at` (`TIMESTAMPTZ`, NOT NULL, `DEFAULT NOW()`)

---

### `channel_configs`
**Purpose:**  
Tracks enabled messaging channels (`web`, `whatsapp`, `instagram`) and simulator/webhook settings per tenant.

**Columns:**
- `id` (`UUID`, PK)
- `tenant_id` (`UUID`, FK → `tenants.id`, NOT NULL)
- `channel` (`VARCHAR(32)`, NOT NULL) — `'web' | 'whatsapp' | 'instagram'`
- `is_enabled` (`BOOLEAN`, NOT NULL, `DEFAULT true`)
- `config` (`JSONB`, NOT NULL, `DEFAULT '{}'::jsonb`)
- `created_at` (`TIMESTAMPTZ`, NOT NULL, `DEFAULT NOW()`)
- `updated_at` (`TIMESTAMPTZ`, NOT NULL, `DEFAULT NOW()`)

---

### `kb_entries`
**Purpose:**  
Stores tenant-specific Knowledge Base items (products, prices, shipping rules, FAQs) with both vector embeddings and full-text search vectors for Hybrid Search.

**Columns:**
- `id` (`UUID`, PK)
- `tenant_id` (`UUID`, FK → `tenants.id`, NOT NULL)
- `title` (`VARCHAR(200)`, NOT NULL)
- `category` (`VARCHAR(32)`, NOT NULL) — `'product' | 'shipping' | 'policy' | 'faq'`
- `content` (`TEXT`, NOT NULL)
- `embedding` (`vector(768)`) — Gemini embedding vector
- `search_vector` (`tsvector`) — `to_tsvector('english', coalesce(title, '') || ' ' || coalesce(content, ''))`
- `created_at` (`TIMESTAMPTZ`, NOT NULL, `DEFAULT NOW()`)
- `updated_at` (`TIMESTAMPTZ`, NOT NULL, `DEFAULT NOW()`)

---

### `threads`
**Purpose:**  
Represents a unified customer conversation across any channel, including AI/Human control state and escalation metadata.

**Columns:**
- `id` (`UUID`, PK)
- `tenant_id` (`UUID`, FK → `tenants.id`, NOT NULL)
- `channel` (`VARCHAR(32)`, NOT NULL) — `'web' | 'whatsapp' | 'instagram'`
- `customer_external_id` (`VARCHAR(255)`, NOT NULL) — phone number, IG handle, or widget session ID
- `customer_name` (`VARCHAR(120)`, NOT NULL)
- `status` (`VARCHAR(32)`, NOT NULL, `DEFAULT 'AI_ACTIVE'`) — `'AI_ACTIVE' | 'NEEDS_HUMAN' | 'HUMAN_ACTIVE' | 'RESOLVED'`
- `escalation_reason` (`TEXT`, NULL)
- `last_message_preview` (`TEXT`, NULL)
- `last_message_at` (`TIMESTAMPTZ`, NOT NULL, `DEFAULT NOW()`)
- `created_at` (`TIMESTAMPTZ`, NOT NULL, `DEFAULT NOW()`)
- `updated_at` (`TIMESTAMPTZ`, NOT NULL, `DEFAULT NOW()`)

---

### `messages`
**Purpose:**  
Stores all inbound customer messages, AI auto-replies, human agent replies, and system timeline events (e.g., takeover/resume logs).

**Columns:**
- `id` (`UUID`, PK)
- `tenant_id` (`UUID`, FK → `tenants.id`, NOT NULL)
- `thread_id` (`UUID`, FK → `threads.id`, NOT NULL)
- `sender_type` (`VARCHAR(32)`, NOT NULL) — `'CUSTOMER' | 'AI' | 'HUMAN' | 'SYSTEM'`
- `body` (`TEXT`, NOT NULL)
- `external_message_id` (`VARCHAR(255)`, NULL) — provider/simulator message ID for deduplication
- `ai_confidence` (`REAL`, NULL) — `0.0` to `1.0` for AI replies
- `delivery_status` (`VARCHAR(32)`, NOT NULL, `DEFAULT 'SENT'`) — `'SENT' | 'DELIVERED' | 'FAILED'`
- `created_at` (`TIMESTAMPTZ`, NOT NULL, `DEFAULT NOW()`)

---

## 4. Relationships

- `tenants` → `users`: One tenant has one owner user in MVP (1:1 / 1:N ready for post-MVP team invites).
- `tenants` → `channel_configs`: One tenant has up to 3 channel configs (`web`, `whatsapp`, `instagram`).
- `tenants` → `kb_entries`: One tenant has many Knowledge Base entries (1:N).
- `tenants` → `threads`: One tenant has many conversation threads (1:N).
- `threads` → `messages`: One thread has many messages (1:N).

---

## 5. Constraints

**Required (`NOT NULL`):**
- `tenants.name`, `tenants.slug`, `tenants.widget_key`
- `users.tenant_id`, `users.email`, `users.password_hash`, `users.name`, `users.role`
- `channel_configs.tenant_id`, `channel_configs.channel`, `channel_configs.is_enabled`
- `kb_entries.tenant_id`, `kb_entries.title`, `kb_entries.category`, `kb_entries.content`
- `threads.tenant_id`, `threads.channel`, `threads.customer_external_id`, `threads.customer_name`, `threads.status`
- `messages.tenant_id`, `messages.thread_id`, `messages.sender_type`, `messages.body`, `messages.delivery_status`

**Unique:**
- `tenants.slug`
- `tenants.widget_key`
- `users.email`
- `channel_configs (tenant_id, channel)` — one config row per channel per tenant
- `threads (tenant_id, channel, customer_external_id)` — one active thread per customer per channel per tenant
- `messages (tenant_id, external_message_id)` WHERE `external_message_id IS NOT NULL` — prevents duplicate webhook ingestion

**Foreign Keys:**
- `users.tenant_id` → `tenants.id` (`ON DELETE CASCADE`)
- `channel_configs.tenant_id` → `tenants.id` (`ON DELETE CASCADE`)
- `kb_entries.tenant_id` → `tenants.id` (`ON DELETE CASCADE`)
- `threads.tenant_id` → `tenants.id` (`ON DELETE CASCADE`)
- `messages.tenant_id` → `tenants.id` (`ON DELETE CASCADE`)
- `messages.thread_id` → `threads.id` (`ON DELETE CASCADE`)

---

## 6. Indexes

- **Index:** `idx_kb_entries_tenant_id` on `kb_entries (tenant_id)`  
  **Reason:** Fast tenant-scoped Knowledge Base listing and filtering.
- **Index:** `idx_kb_entries_embedding` (`HNSW` on `kb_entries.embedding vector_cosine_ops`)  
  **Reason:** Low-latency semantic vector similarity search.
- **Index:** `idx_kb_entries_search_vector` (`GIN` on `kb_entries.search_vector`)  
  **Reason:** Fast keyword full-text search for exact SKUs, prices, sizes, and city names.
- **Index:** `idx_threads_tenant_status_updated` on `threads (tenant_id, status, last_message_at DESC)`  
  **Reason:** Powers the Unified Inbox sort order, status filters, and Live Queue Telemetry counts.
- **Index:** `idx_messages_thread_created` on `messages (thread_id, created_at ASC)`  
  **Reason:** Fast chronological loading of conversation history.

---

## 7. Data Validation

- `channel` must be one of `'web'`, `'whatsapp'`, `'instagram'` (`CHECK` constraint).
- `kb_entries.category` must be one of `'product'`, `'shipping'`, `'policy'`, `'faq'` (`CHECK` constraint).
- `threads.status` must be one of `'AI_ACTIVE'`, `'NEEDS_HUMAN'`, `'HUMAN_ACTIVE'`, `'RESOLVED'` (`CHECK` constraint).
- `messages.sender_type` must be one of `'CUSTOMER'`, `'AI'`, `'HUMAN'`, `'SYSTEM'` (`CHECK` constraint).
- `messages.delivery_status` must be one of `'SENT'`, `'DELIVERED'`, `'FAILED'` (`CHECK` constraint).
- `messages.ai_confidence` when non-null must be between `0.0` and `1.0`.
- `users.email` normalized to lowercase before insert/update.

---

## 8. Soft Delete

**Does the system use soft deletion?**  
No (for MVP).

**Rationale:**  
Threads are closed via `status = 'RESOLVED'` rather than deleted, preserving full support history. Knowledge Base entries (`kb_entries`) are hard-deleted when removed by the owner so outdated prices or policies are immediately purged from AI retrieval.

---

## 9. Auditing

- **Created / Updated timestamps:** Every mutable table records `created_at` and `updated_at` (`TIMESTAMPTZ`).
- **Activity history:** Thread control transitions (e.g., `"AI escalated: refund request"`, `"Owner took over"`, `"Owner resumed AI"`, `"Marked resolved"`) are recorded as `sender_type = 'SYSTEM'` entries in `messages` so the full timeline is visible in the conversation pane.
- **Created by / Deleted by:** Not tracked per-user in MVP because each tenant has a single owner account; will be added alongside multi-agent team invites post-MVP.

---

## 10. Sensitive Data

**Sensitive fields:**
- `users.password_hash`
- `channel_configs.config` (future webhook tokens/secrets)
- `tenants.widget_key`
- Customer identifiers (`threads.customer_external_id`)

**Protection:**
- `password_hash` stored using `bcrypt` (cost factor ≥ 10) and never returned in any API response.
- All queries on `kb_entries`, `threads`, `messages`, and `channel_configs` strictly require `WHERE tenant_id = $1` from the verified JWT or validated `widget_key`.
- Database connections use TLS (`sslmode=require`) in production, and secrets are injected via environment variables.

---

## 11. Migration Rules

Schema changes must:
1. Be documented in `DATABASE.md` before or alongside code changes.
2. Have a numbered, forward-only SQL migration file in `backend/src/db/migrations/` (e.g., `001_init.sql`).
3. Be tested against a local/staging PostgreSQL instance with `pgvector` enabled.
4. Avoid breaking existing production data (prefer additive `ALTER TABLE` statements and safe defaults).

---

## 12. Seed Data

Development seed script (`backend/src/db/seed.js`) will populate a demo MSME tenant (**"Aarav's Apparel"**, `aaravs-apparel`):
- **Owner account:** `owner@aaravs.demo` (with hashed password for local testing).
- **Channel configs:** `web`, `whatsapp` (simulator), and `instagram` (simulator) enabled.
- **Knowledge Base entries (5–6 items):** Product catalog (Blue Cotton Kurta, Linen Shirt with sizes/prices), Delhi/pan-India shipping rules, return/exchange policy, and store hours FAQ—complete with generated Gemini embeddings and `tsvector`.
- **Sample threads (3–4 threads):** Mix of `AI_ACTIVE` (routine price/shipping inquiry), `NEEDS_HUMAN` (delayed order/refund escalation), and `RESOLVED` conversations across WhatsApp, Instagram, and Web Chat so the Unified Inbox and Live Queue Telemetry look realistic immediately on first boot.
