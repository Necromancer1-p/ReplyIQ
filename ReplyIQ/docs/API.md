# API Documentation: ReplyIQ

**Base URL:** `/api`  
**Auth Header (Protected Routes):** `Authorization: Bearer <jwt>`

---

## Health

### GET /health
**Authentication:**  
Not required

**Response (`200 OK`):**
```json
{
  "status": "ok",
  "database": "connected"
}
```

---

## Authentication

### POST /api/auth/signup
**Authentication:**  
Not required

**Request:**
```json
{
  "businessName": "Aarav's Apparel",
  "ownerName": "Aarav Sharma",
  "email": "aarav@shop.demo",
  "password": "StrongPassword123"
}
```

**Validation:**
- `businessName` is required (2–120 chars)
- `ownerName` is required (2–120 chars)
- `email` is required, valid format, and unique
- `password` is required (minimum 8 chars)

**Response (`201 Created`):**
```json
{
  "token": "<jwt>",
  "user": {
    "id": "uuid",
    "email": "aarav@shop.demo",
    "name": "Aarav Sharma",
    "role": "OWNER"
  },
  "tenant": {
    "id": "uuid",
    "name": "Aarav's Apparel",
    "slug": "aaravs-apparel",
    "widgetKey": "uuid"
  }
}
```

---

### POST /api/auth/login
**Authentication:**  
Not required

**Request:**
```json
{
  "email": "aarav@shop.demo",
  "password": "StrongPassword123"
}
```

**Validation:**
- `email` and `password` are required

**Response (`200 OK`):**
```json
{
  "token": "<jwt>",
  "user": {
    "id": "uuid",
    "email": "aarav@shop.demo",
    "name": "Aarav Sharma",
    "role": "OWNER"
  },
  "tenant": {
    "id": "uuid",
    "name": "Aarav's Apparel",
    "slug": "aaravs-apparel",
    "widgetKey": "uuid"
  }
}
```

---

### GET /api/auth/me
**Authentication:**  
Required (`OWNER`)

**Response (`200 OK`):**
```json
{
  "user": {
    "id": "uuid",
    "email": "aarav@shop.demo",
    "name": "Aarav Sharma",
    "role": "OWNER"
  },
  "tenant": {
    "id": "uuid",
    "name": "Aarav's Apparel",
    "slug": "aaravs-apparel",
    "widgetKey": "uuid"
  }
}
```

---

## Knowledge Base

### GET /api/kb-entries
**Authentication:**  
Required (`OWNER`)

**Query Params:**  
`?category=product|shipping|policy|faq` *(optional)*

**Response (`200 OK`):**
```json
{
  "entries": [
    {
      "id": "uuid",
      "title": "Blue Cotton Kurta",
      "category": "product",
      "content": "Price: ₹1,299. Available in S, M, L. Ships pan-India.",
      "createdAt": "2026-12-25T10:00:00.000Z",
      "updatedAt": "2026-12-25T10:00:00.000Z"
    }
  ]
}
```

---

### POST /api/kb-entries
**Authentication:**  
Required (`OWNER`)

**Request:**
```json
{
  "title": "Delhi Shipping Policy",
  "category": "shipping",
  "content": "We deliver to Delhi NCR in 3-5 business days. Free shipping above ₹999."
}
```

**Validation:**
- `title` is required (2–200 chars)
- `category` must be one of `product`, `shipping`, `policy`, `faq`
- `content` is required (5–5000 chars)

**Response (`201 Created`):**
```json
{
  "entry": {
    "id": "uuid",
    "title": "Delhi Shipping Policy",
    "category": "shipping",
    "content": "We deliver to Delhi NCR in 3-5 business days. Free shipping above ₹999.",
    "createdAt": "2026-12-25T10:05:00.000Z",
    "updatedAt": "2026-12-25T10:05:00.000Z"
  }
}
```

---

### PATCH /api/kb-entries/:id
**Authentication:**  
Required (`OWNER`)

**Request:**
```json
{
  "title": "Delhi Shipping Policy",
  "category": "shipping",
  "content": "Updated: Free shipping above ₹799."
}
```

**Validation:**
- At least one of `title`, `category`, or `content` must be provided
- Entry must belong to the authenticated `tenant_id`

**Response (`200 OK`):**
```json
{
  "entry": {
    "id": "uuid",
    "title": "Delhi Shipping Policy",
    "category": "shipping",
    "content": "Updated: Free shipping above ₹799.",
    "createdAt": "2026-12-25T10:05:00.000Z",
    "updatedAt": "2026-12-25T10:10:00.000Z"
  }
}
```

---

### DELETE /api/kb-entries/:id
**Authentication:**  
Required (`OWNER`)

**Response (`200 OK`):**
```json
{
  "deleted": true,
  "id": "uuid"
}
```

---

## Unified Inbox, Takeover & Telemetry

### GET /api/threads
**Authentication:**  
Required (`OWNER`)

**Query Params:**  
`?status=AI_ACTIVE|NEEDS_HUMAN|HUMAN_ACTIVE|RESOLVED&channel=web|whatsapp|instagram&search=` *(all optional)*

**Response (`200 OK`):**
```json
{
  "threads": [
    {
      "id": "uuid",
      "channel": "whatsapp",
      "customerExternalId": "+919876543210",
      "customerName": "Meera",
      "status": "NEEDS_HUMAN",
      "escalationReason": "Customer requested refund for delayed order #1042",
      "lastMessagePreview": "My order #1042 hasn't arrived in 8 days...",
      "lastMessageAt": "2026-12-25T10:15:00.000Z"
    }
  ]
}
```

---

### GET /api/threads/:id
**Authentication:**  
Required (`OWNER`)

**Response (`200 OK`):**
```json
{
  "thread": {
    "id": "uuid",
    "channel": "whatsapp",
    "customerExternalId": "+919876543210",
    "customerName": "Meera",
    "status": "NEEDS_HUMAN",
    "escalationReason": "Customer requested refund for delayed order #1042",
    "lastMessageAt": "2026-12-25T10:15:00.000Z"
  },
  "messages": [
    {
      "id": "uuid",
      "senderType": "CUSTOMER",
      "body": "My order #1042 hasn't arrived in 8 days, I want a refund!",
      "aiConfidence": null,
      "deliveryStatus": "DELIVERED",
      "createdAt": "2026-12-25T10:15:00.000Z"
    }
  ]
}
```

---

### POST /api/threads/:id/takeover
**Authentication:**  
Required (`OWNER`)

**Response (`200 OK`):**
```json
{
  "thread": {
    "id": "uuid",
    "status": "HUMAN_ACTIVE"
  }
}
```

---

### POST /api/threads/:id/resume-ai
**Authentication:**  
Required (`OWNER`)

**Response (`200 OK`):**
```json
{
  "thread": {
    "id": "uuid",
    "status": "AI_ACTIVE",
    "escalationReason": null
  }
}
```

---

### POST /api/threads/:id/resolve
**Authentication:**  
Required (`OWNER`)

**Response (`200 OK`):**
```json
{
  "thread": {
    "id": "uuid",
    "status": "RESOLVED"
  }
}
```

---

### POST /api/threads/:id/messages
**Authentication:**  
Required (`OWNER`)

**Request:**
```json
{
  "body": "Hi Meera, I've checked #1042 — your package is out for delivery today."
}
```

**Validation:**
- `body` is required (1–2000 chars)
- Thread must belong to the authenticated `tenant_id` and be in `HUMAN_ACTIVE` (or `NEEDS_HUMAN` auto-transitions to `HUMAN_ACTIVE`)

**Response (`201 Created`):**
```json
{
  "message": {
    "id": "uuid",
    "senderType": "HUMAN",
    "body": "Hi Meera, I've checked #1042 — your package is out for delivery today.",
    "deliveryStatus": "SENT",
    "createdAt": "2026-12-25T10:18:00.000Z"
  }
}
```

---

### GET /api/telemetry
**Authentication:**  
Required (`OWNER`)

**Response (`200 OK`):**
```json
{
  "telemetry": {
    "openCount": 12,
    "aiHandlingCount": 9,
    "needsHumanCount": 2,
    "humanActiveCount": 1,
    "resolvedCount": 24
  }
}
```

---

## Channels, Simulators & Website Chat Widget

### GET /api/channels
**Authentication:**  
Required (`OWNER`)

**Response (`200 OK`):**
```json
{
  "widgetKey": "uuid",
  "channels": [
    { "channel": "web", "isEnabled": true },
    { "channel": "whatsapp", "isEnabled": true },
    { "channel": "instagram", "isEnabled": true }
  ]
}
```

---

### PATCH /api/channels/:channel
**Authentication:**  
Required (`OWNER`)

**Request:**
```json
{
  "isEnabled": true
}
```

**Validation:**
- `:channel` must be `web`, `whatsapp`, or `instagram`
- `isEnabled` must be a boolean

**Response (`200 OK`):**
```json
{
  "channel": {
    "channel": "whatsapp",
    "isEnabled": true
  }
}
```

---

### POST /api/channels/simulate
**Authentication:**  
Required (`OWNER`)

**Request:**
```json
{
  "channel": "whatsapp",
  "customerExternalId": "+919876543210",
  "customerName": "Rohan",
  "body": "Do you ship to Delhi?",
  "externalMessageId": "sim-msg-001"
}
```

**Validation:**
- `channel` must be `whatsapp` or `instagram`
- `customerExternalId`, `customerName`, and `body` are required
- `externalMessageId` is optional (used for deduplication)

**Response (`201 Created`):**
```json
{
  "threadId": "uuid",
  "customerMessage": { "id": "uuid", "body": "Do you ship to Delhi?" },
  "aiResult": {
    "replied": true,
    "escalated": false,
    "confidence": 0.95,
    "replyBody": "Yes! We deliver to Delhi NCR in 3-5 business days."
  }
}
```

---

### POST /api/widget/:widgetKey/messages
**Authentication:**  
Public (`WIDGET_SESSION` validated via `widgetKey`)

**Request:**
```json
{
  "customerExternalId": "web-visitor-123",
  "customerName": "Meera",
  "body": "What is the price of Blue Cotton Kurta?",
  "externalMessageId": "web-msg-001"
}
```

**Response (`201 Created`):**
```json
{
  "threadId": "uuid",
  "customerMessage": { "id": "uuid", "body": "What is the price of Blue Cotton Kurta?" },
  "aiReply": {
    "id": "uuid",
    "body": "The Blue Cotton Kurta is ₹1,299 and is available in S, M, and L."
  }
}
```

---

### GET /api/widget/:widgetKey/threads/:customerExternalId
**Authentication:**  
Public (`WIDGET_SESSION` validated via `widgetKey`)

**Response (`200 OK`):**
```json
{
  "threadId": "uuid",
  "status": "AI_ACTIVE",
  "messages": []
}
```

---

## Real-Time Socket.IO Events
- **Room:** `tenant:<tenant_id>` (joined after verifying JWT on Socket.IO handshake)
- **Server → Client Events:**
  - `message:new` — `{ threadId, message }`
  - `thread:updated` — `{ thread }`
  - `telemetry:updated` — `{ telemetry }`

---

## Error Format
All `4xx` and `5xx` responses use a consistent JSON envelope:
```json
{
  "error": {
    "code": "THREAD_NOT_FOUND",
    "message": "Thread not found"
  }
}
```

Common error codes: `VALIDATION_ERROR` (`400`), `UNAUTHORIZED` (`401`), `FORBIDDEN` (`403`), `NOT_FOUND` (`404`), `CONFLICT` (`409`), `RATE_LIMITED` (`429`), `SERVICE_UNAVAILABLE` (`503`).

---

## API Rules
- Validate all inputs at the route boundary using `zod`.
- Authenticate all protected endpoints with JWT middleware.
- Authorize every resource access strictly by `tenant_id` from the verified JWT (never from request body).
- Return consistent error responses using the standard `{ error: { code, message } }` envelope.
- Do not expose internal implementation details, SQL errors, or stack traces in API responses.
