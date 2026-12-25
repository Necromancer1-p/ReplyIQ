# Security Guidelines: ReplyIQ

## 1. Authentication

**Authentication Provider:**  
Custom backend authentication (JWT + `bcrypt`)

**Methods:**  
- **Email / Password:** Single-owner login per tenant workspace for MVP (`POST /api/auth/signup`, `POST /api/auth/login`). Passwords hashed with `bcrypt` (cost factor ≥ 10).
- **Session Tokens:** Signed JWTs (short-lived access token or HTTP-only `Secure`, `SameSite=Lax` cookie) carrying `user_id`, `tenant_id`, and `role`.
- **Channel / Widget Verification:** Public Website Chat widget authenticates inbound requests using the tenant's `widget_key`; WhatsApp/Instagram simulators are triggered only from authenticated dashboard sessions or verified webhook endpoints.
- **OAuth / Magic Link:** Not included in MVP (deferred to post-MVP).

---

## 2. Authorization

**Roles:**  
- `OWNER` — Authenticated business owner (single-owner login in MVP)
- `WIDGET_SESSION` — Unauthenticated end-customer scoped to a single Website Chat session + `widget_key`

**Permissions:**

### `OWNER`
- Read/write Knowledge Base entries (`kb_entries`) belonging to their own `tenant_id`.
- View Unified Inbox threads, read/send messages, click **Override / Take Over**, **Resume AI**, and **Mark Resolved** within their own `tenant_id`.
- View Live Queue Telemetry and manage Channel/Simulator configs for their own `tenant_id`.
- Trigger simulated WhatsApp/Instagram inbound messages for their own workspace.

### `WIDGET_SESSION` (End Customer)
- Create/continue only their own `web` thread for the matching `widget_key` (`customer_external_id`).
- Cannot access dashboard routes, Knowledge Base entries, telemetry, or other customers' threads.

**Authorization must be enforced server-side:**  
Every protected REST route and Socket.IO room subscription extracts `tenant_id` exclusively from the verified JWT—never from request body, query parameters, or headers supplied by the client.

---

## 3. Secrets

**Rules:**  
- Never hard-code credentials, `JWT_SECRET`, `DATABASE_URL`, or `GEMINI_API_KEY` in source files.
- Never commit `.env` files or production secrets to Git (`.gitignore` must exclude `.env*`).
- Never expose private secrets (`GEMINI_API_KEY`, `DATABASE_URL`, `JWT_SECRET`) to the Next.js client bundle.
- Use environment variables injected by hosting platforms (Netlify for frontend, Railway/Render/Fly.io for backend).
- Rotate compromised credentials immediately (especially `JWT_SECRET`, `GEMINI_API_KEY`, and `widget_key`).
- Use appropriate secret storage (platform secret managers in production, local `.env` in development).

---

## 4. Environment Variables

**Public (safe for Next.js client bundle — `NEXT_PUBLIC_*`):**  
- `NEXT_PUBLIC_API_URL` — Backend REST API base URL
- `NEXT_PUBLIC_SOCKET_URL` — Backend Socket.IO server URL

**Private (Backend only — never prefixed with `NEXT_PUBLIC_`):**  
- `PORT` — Backend server port
- `NODE_ENV` — `development` | `production`
- `DATABASE_URL` — Managed PostgreSQL connection string (`sslmode=require` in production)
- `JWT_SECRET` — Cryptographically strong secret for signing JWTs (≥ 32 random bytes)
- `GEMINI_API_KEY` — Google Gemini API key for LLM & embedding calls
- `CORS_ORIGIN` — Allowed frontend origin (e.g., Netlify production URL and `http://localhost:3000` in dev)

---

## 5. API Security

**Input Validation:**  
- Validate all incoming REST and Socket.IO payloads server-side using strict schema validation (e.g., `zod`)—enforce types, enum values, and max lengths (`title`, `content`, `body`).
- Use parameterized SQL queries (`$1, $2, ...`) exclusively via `pg` to prevent SQL injection.
- Sanitize/escape rendered chat message text on the frontend to prevent XSS.

**Rate Limiting:**  
- Apply `express-rate-limit` to protect against brute-force and Gemini API cost abuse:
  - Auth routes (`/api/auth/*`): max `10–15` requests per minute per IP.
  - Channel / Widget inbound routes: max `30` messages per minute per IP/session.
  - General authenticated API routes: max `120` requests per minute per IP/tenant.

**CORS:**  
- Dashboard API routes allow only the configured `CORS_ORIGIN` (Netlify frontend + local dev) with credentials enabled.
- Public Website Chat widget endpoints validate `widget_key` and restrict allowed methods (`GET`, `POST`).

**Authentication:**  
- Protect all `/api/kb`, `/api/inbox`, `/api/telemetry`, and `/api/channels` routes with JWT verification middleware.
- Verify JWT on Socket.IO handshake before joining `tenant:<tenant_id>` rooms.

**Authorization:**  
- Every DB read/write includes `WHERE tenant_id = $1` using the authenticated `req.user.tenantId`.
- Cross-tenant resource access returns `404` or `403` without leaking existence.

**HTTP Headers:**  
- Enable `helmet` on Express for secure HTTP headers (`X-Content-Type-Options`, `X-Frame-Options`, `Strict-Transport-Security`, etc.).

---

## 6. Data Protection

**Sensitive Data:**  
- `users.password_hash`
- `tenants.widget_key`
- `channel_configs.config`
- Customer identifiers (`threads.customer_external_id`) and conversation message bodies

**Encryption:**  
- **In Transit:** Enforce HTTPS/WSS in production (Netlify + Railway/Render/Fly.io TLS) and `sslmode=require` for PostgreSQL connections.
- **At Rest:** Passwords hashed with `bcrypt` (cost factor ≥ 10); database storage encrypted at rest by the managed PostgreSQL provider (Neon/Supabase).

**Retention:**  
- Threads and messages are retained until the tenant workspace is deleted or manually purged.
- No third-party AI training: use paid/API-tier Gemini configuration where prompts/KB snippets are not used to train public models.

**Deletion:**  
- Deleting a Knowledge Base entry hard-deletes the row and its embedding immediately so outdated info is never retrieved by AI.
- Deleting a tenant cascades (`ON DELETE CASCADE`) across `users`, `channel_configs`, `kb_entries`, `threads`, and `messages`.

---

## 7. Logging

**Never Log:**  
- Plaintext passwords or `password_hash`
- `GEMINI_API_KEY`, `JWT_SECRET`, `DATABASE_URL`
- Raw JWTs or authorization headers
- Full customer message bodies containing potential PII in production debug logs

**Log (Structured JSON):**  
- Authentication events (signup, login success, login failure with email/IP, invalid token attempts)
- Important state actions (KB entry created/deleted, thread escalated to `NEEDS_HUMAN`, owner takeover/resume, channel config updated)
- Application & AI errors (DB connection errors, Gemini timeouts/fallbacks—stack traces logged server-side only, never returned to client)
- Security events (rate-limit hits, cross-tenant access rejections)

---

## 8. File Uploads

*(MVP Note: File uploads are **disabled in the MVP**; Knowledge Base entries are created via structured text forms. The rules below apply when post-MVP CSV/PDF bulk KB upload is enabled.)*

**Allowed File Types:**  
- `.csv`, `.txt`, `.pdf` (validated by both MIME type and magic bytes, not just file extension)

**Maximum Size:**  
- `5 MB` per file

**Validation:**  
- Reject executable, script, or archive files.
- Parse and extract text in a sandboxed/non-executing parser before chunking and indexing into `kb_entries`.

**Storage:**  
- Process in memory or temporary isolated directory and discard raw file after text extraction, or store in private object storage scoped by `tenant_id` (never publicly readable).

---

## 9. Security Checklist

- [ ] Authentication implemented (JWT + `bcrypt` single-owner login + `widget_key` verification)
- [ ] Authorization implemented (`tenant_id` enforced server-side on every query and Socket.IO room)
- [ ] Server-side validation implemented (`zod` schemas + parameterized SQL queries)
- [ ] Secrets protected (`.env` gitignored, no private keys in `NEXT_PUBLIC_*`)
- [ ] Sensitive data protected (TLS in transit, `bcrypt` hashes, no PII/secrets in logs)
- [ ] Rate limiting enabled on auth, widget, and AI-triggering endpoints
- [ ] File uploads disabled in MVP (or strictly validated if enabled later)
- [ ] Errors do not expose sensitive details (generic client messages, no stack traces in production)
- [ ] Dependencies reviewed (`npm audit` clean before deployment)
