# Product Requirements Document (PRD): ReplyIQ

## 1. Product Overview

**Product Name:**  
ReplyIQ

**One-Line Description:**  
ReplyIQ is a multi-tenant, AI-powered customer support aggregator that unifies WhatsApp, Instagram DMs, and website chat into a single dashboard with knowledge-grounded AI auto-replies and one-click human takeover for MSMEs.

**Product Type:**  
Multi-Tenant SaaS (B2B Operational Intelligence & Customer Support Platform)

**Primary Platform:**  
Web Application (Responsive Desktop-first Dashboard + Embeddable Website Chat Widget)

---

## 2. Problem

**What problem are we solving?**  
Small and medium businesses (MSMEs) and online sellers receive customer inquiries across fragmented channels—WhatsApp, Instagram DMs, and website chat. Because most incoming messages are repetitive questions (pricing, size/variant availability, shipping rules), business owners spend hours manually replying across multiple apps and devices, leading to slow response times, missed messages, and disorganized tracking.

**Why does this problem matter?**  
In e-commerce and local retail, response speed directly determines conversion. Delayed replies cause prospective buyers to drop off and buy from competitors. At the same time, MSMEs cannot afford dedicated 24/7 support teams, while traditional rule-based chatbots feel robotic and fail when customers have nuanced issues like delayed shipments or refund requests.

**How are users solving this today?**  
- Switching manually between WhatsApp Business, Instagram app, and website chat tools on personal or shared phones.
- Using static "quick reply" templates or basic keyword-triggered auto-responders that break on natural language questions.
- Hiring part-time staff or handling support personally after business hours.

---

## 3. Goal

**Primary Goal:**  
Enable MSMEs to resolve routine customer queries automatically 24/7 across all messaging channels while giving business owners instant visibility and one-click human control over complex or sensitive conversations with ReplyIQ.

**Secondary Goals:**  
- Reduce average first-response time to under a few seconds for routine queries.
- Eliminate app-switching by consolidating WhatsApp, Instagram, and Website chat into one unified queue.
- Provide strict multi-tenant data isolation so each business operates independently with its own channels, knowledge base, and telemetry.
- Surface real-time operational telemetry so owners immediately know what the AI is handling versus what needs human attention.

---

## 4. Target Users

### User Type 1: MSME / Online Shop Owner (Primary Decision Maker & Operator)
**Name:**  
Aarav, D2C Apparel & Lifestyle Shop Owner

**Description:**  
Runs a growing online/social-commerce business (5–50 orders/day) selling via Instagram, WhatsApp, and a storefront website, often wearing multiple hats (inventory, fulfillment, marketing, and support).

**Needs:**  
- A single dashboard to see every customer conversation regardless of channel.
- Automated, accurate answers to repetitive FAQs using his actual product catalog and store policies.
- Immediate alerts and easy manual takeover when a customer is upset or has an order issue.

**Pain Points:**  
- Constantly checking multiple phones/apps and missing DMs during busy hours.
- Answering "Price?", "Available in M?", and "Shipping to Delhi?" dozens of times a day.
- Distrust of generic chatbots that hallucinate prices or give robotic, unhelpful responses.

---

### User Type 2: Support Agent / Store Manager
**Name:**  
Priya, Store Operations & Support Lead

**Description:**  
Handles daily order inquiries, returns, and escalations on behalf of the business owner during working hours.

**Needs:**  
- Clear queue prioritization showing which threads urgently need human intervention.
- Full conversation context (channel, customer history, prior AI replies) before stepping in.
- Ability to pause AI on a thread with one click and hand it back to AI once resolved.

**Pain Points:**  
- Wasting time triaging basic FAQs instead of focusing on high-value order issues.
- Confusion over whether a colleague or bot has already replied to a customer.

---

### User Type 3: End Customer (Indirect User)
**Name:**  
Meera, Online Shopper

**Description:**  
Messages the business on WhatsApp, Instagram, or the website widget asking pre-purchase questions or requesting post-purchase support.

**Needs:**  
- Fast, accurate answers at any hour without waiting until the next business day.
- Smooth escalation to a real human when something goes wrong with an order.

**Pain Points:**  
- Waiting hours for a simple price or stock check.
- Getting stuck in frustrating rule-based chatbot loops during a delivery or refund issue.

---

## 5. User Stories

- **As a business owner**, I want to register my business and get an isolated workspace so that my customers, channels, and store policies remain completely private and separate from other businesses.
- **As a business owner**, I want to upload my product catalog, pricing, shipping rules, and FAQs into a Knowledge Base so that the AI gives accurate, shop-specific answers.
- **As a business owner**, I want to connect my WhatsApp, Instagram, and Website chat to one dashboard so that I never have to switch apps to reply to customers.
- **As a support agent**, I want the AI to automatically answer routine queries 24/7 so that I only spend time on complex issues.
- **As a support agent**, I want the system to flag upset customers or tricky queries (like missing orders or refund requests) so that I can prioritize them immediately.
- **As a support agent**, I want to click **Override / Take Over** on any thread to pause the AI and reply personally so that the AI never interrupts a sensitive human conversation.
- **As a business owner**, I want to view live queue telemetry (open threads, AI-handled threads, human-needed threads) so that I can monitor support health at a glance.

---

## 6. Core Features

### Feature 1 — Unified Multi-Channel Inbox
**Purpose:**  
Aggregates incoming customer conversations from WhatsApp, Instagram DMs, and Website Chat into a single, real-time queue per tenant.

**User Flow:**  
1. Customer sends a message on WhatsApp, Instagram DM, or the embedded Website Chat widget.
2. Backend ingests the message via webhook/socket, identifies the tenant and customer thread, and stores it.
3. The thread appears in the unified inbox list with channel badge (WhatsApp / Instagram / Web), customer identifier, latest message preview, timestamp, and current status (`AI_ACTIVE`, `NEEDS_HUMAN`, `HUMAN_ACTIVE`, `RESOLVED`).
4. Agent clicks a thread to view the full chronological message history and metadata.

**Inputs:**  
- Inbound channel payloads (sender ID, message text, channel type, timestamp, tenant identifier).
- Agent filter/search selections (status filter, channel filter, search query).

**Outputs:**  
- Sorted, filterable conversation queue.
- Real-time message thread view with sender attribution (`Customer`, `AI`, `Human Agent`).

**Acceptance Criteria:**  
- Messages from all three channels (WhatsApp, Instagram, Website Chat) appear in the same inbox list with distinct channel indicators.
- New messages update the inbox and open thread in real time without manual page refresh.
- Threads are strictly scoped to the authenticated tenant.

**Edge Cases:**  
- Duplicate webhook delivery from a channel provider (must be deduplicated via message ID).
- Out-of-order message timestamps or unsupported media attachments (gracefully display fallback placeholder).

---

### Feature 2 — Knowledge-Grounded AI Auto-Pilot
**Purpose:**  
Automatically generates and sends accurate, context-aware replies to routine customer queries using only the tenant's configured Knowledge Base.

**User Flow:**  
1. Business owner uploads/edits Knowledge Base entries (products, prices, variants, shipping rules, return policies, FAQs).
2. Customer sends a message in a thread where AI is active (`AI_ACTIVE`).
3. System retrieves relevant Knowledge Base context for that tenant and evaluates whether the query can be confidently answered.
4. If routine and grounded in the Knowledge Base, AI sends a reply back through the originating channel and logs it in the thread.
5. If any default escalation rule triggers—(a) `confidence < 0.75` or no relevant KB match, (b) sensitive intents (refunds, damaged/missing orders, payment issues), (c) negative/angry sentiment, or (d) explicit request for a human—the AI does not guess and flags the thread as `NEEDS_HUMAN` with an escalation reason.

**Inputs:**  
- Customer message + recent conversation history.
- Tenant Knowledge Base documents/entries.

**Outputs:**  
- Grounded AI reply dispatched to the originating channel, OR escalation flag (`NEEDS_HUMAN`) with reason.

**Acceptance Criteria:**  
- AI responses strictly reference the tenant's Knowledge Base and never leak data from another tenant.
- When `confidence < 0.75`, no KB match is found, or default escalation rules trigger (refunds/damaged/missing orders/payment issues, negative sentiment, or explicit human request), the thread status automatically switches to `NEEDS_HUMAN`.
- All AI messages are clearly labeled as AI-generated in the dashboard.

**Edge Cases:**  
- Empty Knowledge Base for a newly onboarded tenant (should escalate to human rather than hallucinate).
- LLM API timeout or rate limit (gracefully fall back to `NEEDS_HUMAN` without crashing the webhook).

---

### Feature 3 — Seamless Human Takeover (Manual Override)
**Purpose:**  
Allows a human agent to pause the AI on a specific conversation with one click, respond personally, and optionally resume AI auto-pilot later.

**User Flow:**  
1. Agent sees a flagged (`NEEDS_HUMAN`) or active AI thread in the inbox.
2. Agent clicks **Override / Take Over**.
3. Thread status changes to `HUMAN_ACTIVE`; AI auto-replies are immediately paused for that thread.
4. Agent types and sends a reply, which is delivered to the customer on their originating channel.
5. Once resolved, agent can mark the thread `RESOLVED` or click **Resume AI**.

**Inputs:**  
- Takeover / Resume AI action trigger.
- Human agent message text.

**Outputs:**  
- Updated thread state (`HUMAN_ACTIVE` / `RESOLVED` / `AI_ACTIVE`).
- Outbound message delivered to the customer's channel.

**Acceptance Criteria:**  
- Clicking **Override / Take Over** immediately prevents the AI from replying to subsequent customer messages in that thread.
- Agent replies are routed to the exact channel the customer used.
- Transition events (e.g., "Agent took over") are recorded in the thread timeline.

**Edge Cases:**  
- Customer sends a new message at the exact moment an agent clicks Take Over (status check before AI dispatch prevents double-reply).
- Channel delivery failure (surface error state in UI with retry option).

---

### Feature 4 — Multi-Tenant Workspace & Knowledge Base Management
**Purpose:**  
Provides isolated tenant accounts where each business manages its own users, channel connections, and Knowledge Base.

**User Flow:**  
1. Business owner signs up and creates a workspace (tenant).
2. Owner configures channel credentials/webhooks and populates the Knowledge Base (manual entries, FAQs, or file/catalog upload).
3. All inbox threads, AI context, and telemetry are isolated to that workspace.

**Inputs:**  
- Auth credentials, business profile, channel configuration, Knowledge Base items.

**Outputs:**  
- Authenticated session scoped to `tenant_id`.
- Indexed/searchable tenant Knowledge Base.

**Acceptance Criteria:**  
- Every API request and database query enforces `tenant_id` isolation.
- Tenants can add, edit, and delete Knowledge Base entries and see changes reflected in subsequent AI replies.

**Edge Cases:**  
- Unauthorized cross-tenant access attempt (must return `403`/`404`).

---

### Feature 5 — Live Queue Telemetry
**Purpose:**  
Gives business owners an instant operational snapshot of support volume, AI automation rate, and urgent human escalations.

**User Flow:**  
1. Owner opens the dashboard.
2. Top telemetry bar displays live counts: **Open Threads**, **AI Handling**, and **Needs Human Attention**.
3. Counts update automatically as threads arrive, escalate, or get resolved.

**Inputs:**  
- Real-time thread status aggregations per tenant.

**Outputs:**  
- Live KPI counters and optional quick-filter triggers (e.g., clicking "Needs Human Attention" filters the inbox to escalated threads).

**Acceptance Criteria:**  
- Telemetry counters accurately reflect the current database state for the active tenant.
- Updates occur in real time or near real time as thread statuses change.

---

## 7. Non-Goals

The following are intentionally **NOT** part of this version:
- Voice/phone call support or IVR integration.
- Full CRM, invoicing, or order-management/ERP replacement (only lightweight support context).
- Outbound bulk marketing campaigns or promotional broadcasts.
- Native iOS/Android mobile apps (MVP is a responsive web dashboard).
- Automated refund processing or direct payment gateway mutations.

---

## 8. MVP Scope

**Must Have:**  
- Multi-tenant authentication (single-owner login per tenant) and strict workspace isolation.
- Unified Inbox supporting a live Website Chat widget + mock/webhook simulators for WhatsApp & Instagram DMs.
- Knowledge Base CRUD (FAQs, products, prices, shipping rules) per tenant.
- Knowledge-grounded AI auto-pilot powered by Google Gemini (`gemini-3.5-flash-lite` with `gemini-3.5-flash` fallback and Structured Outputs) and PostgreSQL Hybrid Search (`pgvector` + `tsvector`), with automatic escalation (`NEEDS_HUMAN`) on low confidence or sensitive topics.
- One-click **Override / Take Over** and **Resume AI** per thread.
- Live Queue Telemetry bar (Open, AI-Handled, Needs Human).

**Nice to Have:**  
- Multi-agent team invites and role-based access control (Owner vs. Support Agent).
- Bulk CSV/PDF upload for Knowledge Base ingestion.
- Canned responses / quick macros for human agents.
- Basic analytics chart (AI resolution rate over time, average response time).

**Future:**  
- Direct Shopify / WooCommerce order-status lookup integration.
- Multi-language auto-translation for regional MSMEs.
- Native mobile companion app for shop owners on the go.
- Proactive CSAT (customer satisfaction) rating after thread resolution.

---

## 9. Success Metrics

**Primary Metrics:**  
- **AI Auto-Resolution Rate:** Percentage of incoming threads resolved by AI without requiring human takeover (target: ≥ 60% for routine FAQ traffic).
- **Median First-Response Time:** Time from customer message to first AI or human reply (target: < 5 seconds for AI-handled queries).
- **Human Escalation Accuracy:** Percentage of escalated threads that genuinely required human judgment.

**Secondary Metrics:**  
- Daily Active Tenants & active connected channels per tenant.
- Average time to resolution for `NEEDS_HUMAN` threads.
- Knowledge Base coverage (reduction in fallback/unanswered queries over time).

---

## 10. Constraints

**Technical:**  
- Must enforce strict multi-tenant isolation at both API and data layers (`tenant_id` scoping).
- AI inference uses **Google Gemini** (`gemini-3.5-flash-lite` with `gemini-3.5-flash` fallback) with strict JSON Structured Outputs, grounded via **PostgreSQL Hybrid Search** (`pgvector` + `tsvector` with Reciprocal Rank Fusion) to minimize hallucinations and catch exact SKUs/prices/cities.
- MVP WhatsApp and Instagram channels will use mock/webhook simulators; Website Chat will run via live widget.
- Real-time or near-real-time updates required for inbox and telemetry.

**Business:**  
- Token/LLM inference costs per message must remain low enough to support affordable MSME SaaS pricing.
- Onboarding must be simple enough for non-technical shop owners.

**Design:**  
- Clean, low-clutter Operational Intelligence UI—owners should understand queue status within 3 seconds of opening the dashboard.
- Clear visual distinction between AI replies, human agent replies, and escalated threads.

**Timeline:**  
- Phased delivery: MVP focusing on core multi-tenant inbox, KB-grounded AI, manual override, and live telemetry before expanding to third-party commerce integrations.

---

## 11. Assumptions

- MSMEs have basic digital product/policy information (prices, FAQs, shipping rules) they can enter or upload into the Knowledge Base.
- Official or sandbox APIs/webhooks (WhatsApp Business API, Instagram Messaging API, and custom WebSocket/REST for Website Chat) are available for channel integration.
- Business owners prefer AI to escalate uncertain queries rather than risk giving wrong answers to customers.

---

## 12. Open Questions

All MVP product and architecture decisions are resolved:
- **Product Name:** **ReplyIQ**
- **LLM & Retrieval Stack:** **Google Gemini** (`gemini-3.5-flash-lite` / `gemini-3.5-flash` with Structured Outputs + `gemini-embedding-001`) + **PostgreSQL Hybrid Search** (`pgvector` + `tsvector`)
- **MVP Channel Integrations:** Live Website Chat widget + **mock/webhook simulators** for WhatsApp & Instagram DMs
- **MVP Authentication:** **Single-owner login per tenant** (multi-agent team invites deferred to post-MVP)
- **Default `NEEDS_HUMAN` Escalation Rules:** Triggered if `confidence < 0.75` / no KB match, sensitive intents (refunds, damaged/missing orders, payment issues), negative/angry sentiment, or explicit request for a human.

---

## 13. Definition of Done

The feature/product is considered complete when:
- [ ] All MVP requirements (Multi-tenant auth, Unified Inbox, Knowledge Base, AI Auto-Pilot, Manual Override, Live Telemetry) are implemented.
- [ ] Critical user flows (inbound message → AI reply, inbound message → escalation → human takeover → reply, tenant isolation) work end-to-end.
- [ ] Automated unit and integration tests pass.
- [ ] Production build succeeds cleanly for both `backend` and `frontend`.
- [ ] Security requirements (auth, tenant isolation, input validation, secret management) are satisfied.
- [ ] Documentation (setup guide, API docs, environment variables) is updated.
