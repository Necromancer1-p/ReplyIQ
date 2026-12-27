# UX Flows: ReplyIQ

## Flow 1 — Business Owner Registration & Workspace Onboarding
1. User lands on the public ReplyIQ hero page (`/`, with interactive AI vs. Takeover preview) and clicks **Create Workspace** to open `/signup` (or **Sign In** → `/login`, or **Open Inbox** → `/inbox` if already authenticated).
2. User enters their business name (e.g., *"Aarav's Apparel"*), owner email, and password.
3. Client-side and server-side validation run (valid email format, password strength, unique email).
4. Backend creates the isolated tenant (`tenant_id`), hashes the password, and creates the single-owner account.
5. Auth session/token is issued and stored.
6. User is redirected to the **Workspace Onboarding** checklist (Add first Knowledge Base entry → Test Chat Simulator → Open Unified Inbox).

**Success:**  
Tenant workspace is created with strict `tenant_id` isolation, and the owner lands on the dashboard with a 3-step onboarding prompt.

**Failure:**  
- Duplicate email returns an inline error (`"An account with this email already exists"`).
- Invalid password/missing business name highlights the respective input in `Error` state without clearing the form.

**Loading State:**  
Submit button shows an inline `16px` spinner (`"Creating workspace..."`) and disables duplicate submissions.

---

## Flow 2 — Knowledge Base Creation & Management
1. Business owner navigates to **Knowledge Base** in the left sidebar.
2. User clicks **Add Entry** (e.g., Product, Pricing, Shipping Rule, or FAQ).
3. Modal or slide-over drawer opens with fields: **Title**, **Category** (`Product`, `Shipping`, `Policy`, `FAQ`), and **Content**.
4. User fills in the details (e.g., *"Blue Cotton Kurta — ₹1,299. Available in S, M, L. Free shipping to Delhi in 3–5 days."*) and clicks **Save Entry**.
5. Backend validates the payload, saves the entry scoped to `tenant_id`, generates a Gemini embedding (`pgvector`), and updates the `tsvector` full-text index.
6. Modal closes and the new entry appears in the Knowledge Base list.

**Success:**  
Entry is indexed for Hybrid Search and immediately available to the AI Auto-Pilot. A top-right success toast (`"Knowledge Base entry saved"`) appears.

**Failure:**  
Validation or indexing error displays an inline error banner inside the modal (`"Failed to save entry. Please try again."`) while preserving typed input.

**Loading State:**  
Initial page load shows skeleton rows (`#DFE5E2` light / `#263140` dark); saving shows a button spinner.

**Empty State:**  
Centered muted book/database icon with heading *"Your Knowledge Base is empty"*, one-line helper text, and a primary **Add First Entry** CTA.

---

## Flow 3 — Channel Connection & Simulator Setup
1. Business owner navigates to **Channels & Simulators** in the sidebar.
2. User views the three MVP channels: **Website Chat Widget**, **WhatsApp (Simulator)**, and **Instagram DMs (Simulator)**.
3. For **Website Chat**, user copies the embed snippet / widget token or clicks **Launch Live Widget Preview**.
4. For **WhatsApp** and **Instagram**, user toggles the simulator active or opens the **Inbound Message Simulator** panel to send test customer messages as if they came from WhatsApp or Instagram webhooks.

**Success:**  
Selected channels show an active status badge, and simulated or widget messages route directly into the tenant's Unified Inbox.

**Failure:**  
If a webhook/simulator payload fails validation or tenant lookup fails, an inline error banner displays the failure reason with a **Retry** button.

---

## Flow 4 — Inbound Customer Message & AI Auto-Pilot Reply
1. Customer sends a routine message (e.g., *"Do you ship to Delhi? And what is the price of the Blue Cotton Kurta?"*) via the Website Chat widget or WhatsApp/Instagram simulator.
2. Backend ingests the message, deduplicates by message ID, resolves `tenant_id`, and creates or updates the thread (`status: AI_ACTIVE`).
3. Inbox updates in real time: the thread moves to the top with its channel badge (`WhatsApp` / `Instagram` / `Web`) and `AI Active` pill.
4. Backend runs **PostgreSQL Hybrid Search** (`pgvector` + `tsvector` with RRF) against the tenant's Knowledge Base.
5. Backend calls **Google Gemini** (`gemini-2.5-flash` with Structured Outputs) using the retrieved KB context and recent thread history.
6. Gemini returns `{ reply, confidence: 0.95, needs_human: false, escalation_reason: null }`.
7. Backend saves the AI reply, dispatches it back to the originating channel/simulator, and updates the thread view in real time with an **AI** attribution badge.

**Success:**  
Customer receives an accurate, shop-specific answer within seconds, and the thread stays in `AI_ACTIVE` without requiring owner effort.

**Failure:**  
If Gemini times out, errors, or returns invalid output, the backend safely falls back to `NEEDS_HUMAN` (`escalation_reason: "AI service unavailable"`) instead of sending a broken or hallucinated reply.

**Loading State:**  
While Gemini is generating, the customer widget shows a subtle typing indicator (`"Replying..."`), and the dashboard thread shows an `AI thinking` indicator.

---

## Flow 5 — Automatic Escalation (`NEEDS_HUMAN`) & Human Takeover
1. Customer sends a sensitive or out-of-scope message (e.g., *"My order #1042 is 8 days late, I want a refund!"* or *"Let me talk to a real person"*).
2. Gemini evaluates the message + KB and triggers a default escalation rule (`confidence < 0.75`, refund/missing order intent, negative sentiment, or explicit human request), returning `needs_human: true` with `escalation_reason`.
3. Backend sets thread status to `NEEDS_HUMAN`, pauses AI auto-replies, and highlights the thread in `Warning` amber in the Unified Inbox while incrementing the **Needs Human** telemetry counter.
4. Business owner clicks the flagged thread, reads the escalation reason and full conversation history, and clicks **Override / Take Over**.
5. Thread status transitions to `HUMAN_ACTIVE`, a system event (`"Owner took over conversation"`) is logged in the timeline, and the reply composer becomes active.
6. Owner types a personal response and clicks **Send** (or presses `Enter`).
7. Once the issue is solved, owner clicks **Mark Resolved** (`RESOLVED`) or **Resume AI** (`AI_ACTIVE`).

**Success:**  
AI immediately stops replying upon escalation or takeover; the customer receives the owner's personal message on the exact channel they messaged from.

**Failure:**  
If outbound message delivery fails, the message shows a `Failed to send` state in `Error` red with a one-click **Retry** button.

**Disabled State:**  
When a thread is in `AI_ACTIVE`, the manual reply composer is disabled with a helper prompt: *"Click Override / Take Over to reply manually."*

---

## Flow 6 — Live Queue Telemetry & Inbox Filtering
1. Business owner opens the **Inbox** (`/inbox`).
2. Top header bar displays live telemetry counters: **Open Threads**, **AI Handling**, and **Needs Human**.
3. Owner clicks the **Needs Human** telemetry pill (or uses the channel/status filter chips: `All`, `WhatsApp`, `Instagram`, `Web`).
4. Thread list filters immediately to show only matching conversations, sorted by most recent activity or urgency.
5. As new messages arrive or threads are taken over/resolved, telemetry counters and list badges update automatically in real time.

**Success:**  
Owner identifies urgent escalations within 3 seconds and triages the queue without refreshing the browser.

**Empty State:**  
- If the entire inbox is empty: centered icon with *"No conversations yet"* and a **Test in Chat Simulator** CTA.
- If a filter returns no matches (e.g., `Needs Human = 0`): *"All caught up! No threads need human attention right now."* with a **Clear Filters** button.

**Error State:**  
If real-time connection drops, a subtle top banner displays *"Live updates paused — reconnecting..."* with a manual **Refresh** action.
