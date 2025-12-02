# System Architecture - Finance Recovery Agent

Complete technical architecture for interview discussions.

---

## High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Browser (React/Next.js)                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │Dashboard │  │Borrowers │  │Campaigns │  │   Chat   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP/REST API
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              Next.js API Routes (Backend)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Borrowers   │  │  Campaigns   │  │   Messages   │     │
│  │     API      │  │     API      │  │     API      │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                          │                                  │
│  ┌──────────────────────┴───────────────────┐              │
│  │          Business Logic Layer            │              │
│  │  - CSV Parser                             │              │
│  │  - Campaign Execution                     │              │
│  │  - Conversation Handler ◄────────┐       │              │
│  └──────────────────────┬────────────┘       │              │
└────────────────────────┬┴──────────────────┬─┴──────────────┘
                         │                   │
                    ┌────▼────┐         ┌────▼────┐
                    │ MongoDB │         │ Ollama  │
                    │         │         │  LLM    │
                    │ Models: │         │(llama3) │
                    │ - Borrower        └─────────┘
                    │ - Campaign
                    │ - Message
                    └─────────┘
```

---

## Technology Stack

### Frontend
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Custom CSS (no framework)
- **HTTP Client:** Axios
- **State Management:** React Hooks (useState, useEffect)

### Backend
- **Runtime:** Node.js (Next.js API Routes)
- **Language:** TypeScript
- **Framework:** Next.js serverless functions
- **Validation:** Manual validation (can add Zod later)

### Database
- **Database:** MongoDB
- **ODM:** Mongoose
- **Models:** Borrower, Campaign, Message

### AI/LLM
- **LLM Service:** Ollama (local)
- **Model:** llama3 (default, configurable)
- **Fallback:** Template-based messages

---

## Data Models

### Borrower Schema
```typescript
{
  _id: ObjectId
  name: string
  phone: string (unique)
  email: string
  preferredChannel: 'WHATSAPP' | 'SMS' | 'EMAIL'
  language: string (default: 'en')
  amountDue: number
  daysOverdue: number
  lastPaymentDate: Date (optional)
  riskScore: number (1-5)
  status: 'NEW' | 'CONTACTED' | 'PTP' | 'DISPUTE' | 'UNRESPONSIVE'
  metadata: object (optional)
  createdAt: Date
  updatedAt: Date
}
```

### Campaign Schema
```typescript
{
  _id: ObjectId
  name: string
  description: string (optional)
  channel: 'WHATSAPP' | 'SMS' | 'EMAIL' | 'MIXED'
  filters: {
    minDaysOverdue?: number
    maxDaysOverdue?: number
    minAmountDue?: number
    maxAmountDue?: number
    riskScore?: number[]
    status?: string[]
  }
  status: 'DRAFT' | 'RUNNING' | 'PAUSED' | 'COMPLETED'
  totalBorrowers: number
  messagesGenerated: number
  createdAt: Date
  updatedAt: Date
}
```

### Message Schema
```typescript
{
  _id: ObjectId
  borrowerId: ObjectId (ref: Borrower)
  campaignId: ObjectId (ref: Campaign, optional)
  direction: 'INCOMING' | 'OUTGOING'
  channel: 'WHATSAPP' | 'SMS' | 'EMAIL'
  subject: string (for email)
  body: string
  action: 'ASK_INFO' | 'CONFIRM_PLAN' | 'REMIND_GENTLY' | 'ESCALATE_HUMAN'
  rawModelOutput: string (for debugging)
  metadata: object (optional)
  createdAt: Date
  updatedAt: Date
}
```

---

## API Architecture

### RESTful Endpoints

**Borrowers:**
- `GET /api/borrowers` - List with filters (status, daysOverdue)
- `POST /api/borrowers` - Create single borrower
- `GET /api/borrowers/[id]` - Get borrower + messages
- `PATCH /api/borrowers/[id]` - Update borrower
- `POST /api/borrowers/upload` - Upload CSV

**Campaigns:**
- `GET /api/campaigns` - List campaigns
- `POST /api/campaigns` - Create campaign
- `GET /api/campaigns/[id]` - Get campaign details
- `PATCH /api/campaigns/[id]` - Update campaign
- `POST /api/campaigns/[id]/run` - Execute campaign

**Messages:**
- `GET /api/messages?borrowerId=xxx` - Get conversation
- `POST /api/messages/incoming` - Simulate borrower reply

**Stats:**
- `GET /api/stats` - Dashboard metrics

### Request/Response Format

**Standard Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message here"
}
```

---

## Core Workflows

### 1. Upload Borrowers (CSV)

```
User uploads CSV
     ↓
Frontend sends FormData to /api/borrowers/upload
     ↓
Backend: parseCSV() validates each row
     ↓
Backend: Batch insert to MongoDB (with error handling)
     ↓
Response: { total, success, failed, errors }
```

**Key Features:**
- Row-by-row validation
- Duplicate phone detection
- Partial success (some rows can fail)

### 2. Run Campaign

```
User clicks "Run Campaign"
     ↓
POST /api/campaigns/[id]/run
     ↓
Query borrowers matching campaign filters
     ↓
For each borrower:
  - Fetch conversation history
  - Call LLM: generateMessage(borrower, channel, history)
  - Parse LLM output (action, subject, body)
  - Save OUTGOING message
  - Update borrower status
     ↓
Update campaign stats (totalBorrowers, messagesGenerated)
     ↓
Set campaign status = 'COMPLETED'
```

**Key Features:**
- Filters: daysOverdue, amountDue, riskScore
- Channel selection (per borrower or campaign-wide)
- Error isolation (one failure doesn't stop others)

### 3. Conversation Simulation

```
User types message in chat
     ↓
POST /api/messages/incoming { borrowerId, message }
     ↓
Save INCOMING message to DB
     ↓
Fetch full conversation history
     ↓
Call LLM: generateMessage(borrower, channel, history)
     ↓
Parse AI response
     ↓
Save OUTGOING message to DB
     ↓
Update borrower status based on action:
  - CONFIRM_PLAN → status = 'PTP'
  - ESCALATE_HUMAN → status = 'DISPUTE'
     ↓
Return both messages to frontend
     ↓
UI updates chat window
```

**Key Features:**
- Context-aware (uses history)
- Real-time status updates
- Action-based routing

---

## LLM Integration

### Prompt Engineering

**Structure:**
```
System Context
  ↓
Borrower Information (name, amountDue, daysOverdue, riskScore)
  ↓
Channel Formatting Instructions (Email/SMS/WhatsApp)
  ↓
Conversation History (if exists)
  ↓
Task Instructions (ask for plan, confirm, remind, escalate)
  ↓
Output Format (ACTION: ... MESSAGE: ...)
```

**Example Prompt:**
```
You are a professional, empathetic collections agent...

Borrower: John Doe
Amount Due: $1500
Days Overdue: 45

Channel: WHATSAPP

This is the FIRST contact. Your task:
1. Greet politely
2. Mention overdue payment
3. Ask about payment plan
4. Offer flexibility

ACTION: Choose one of [ASK_INFO, CONFIRM_PLAN, REMIND_GENTLY, ESCALATE_HUMAN]
MESSAGE: [your message]
```

### Output Parsing

```typescript
Raw LLM Output:
  "ACTION: ASK_INFO
   MESSAGE: Hi John, I hope you're doing well..."

Parse:
  - Extract ACTION → update borrower status
  - Extract MESSAGE → save to DB
  - Extract SUBJECT (if email)
```

### Fallback Strategy

If Ollama fails:
1. Catch error
2. Use template-based message
3. Log error for debugging
4. Return generic but professional message

---

## Database Indexes

**Borrower:**
- `phone` (unique)
- `status`
- `daysOverdue`

**Campaign:**
- `status`
- `createdAt` (desc)

**Message:**
- `borrowerId + createdAt` (compound, for conversation queries)
- `campaignId`
- `direction`

**Why?** These indexes optimize:
- Campaign filtering queries
- Message history retrieval
- Dashboard aggregations

---

## Scalability Considerations

### Current MVP Limitations
- Single server (Next.js)
- Local Ollama (CPU-based)
- No caching layer
- Sequential message generation

### Production Optimizations

**1. LLM Layer:**
- Switch to cloud LLM (OpenAI, Anthropic) for faster responses
- OR: Deploy Ollama on GPU instance (AWS p3, GCP)
- Implement request queuing (Bull, BullMQ)
- Add response caching for common queries

**2. Database:**
- Use MongoDB Atlas with sharding
- Add Redis for session/cache
- Implement connection pooling
- Use aggregation pipeline for stats

**3. Message Delivery:**
- Integrate real channels (Twilio, WhatsApp Business API)
- Add message queue (RabbitMQ, SQS)
- Implement retry logic
- Add delivery status tracking

**4. Infrastructure:**
- Deploy frontend to Vercel
- API to AWS Lambda / Cloudflare Workers
- Use CDN for static assets
- Add monitoring (Sentry, DataDog)

---

## Security Considerations

### Current Implementation
- ✅ Input validation (required fields)
- ✅ Duplicate prevention (unique phone)
- ✅ Error handling (try/catch)
- ✅ Environment variables (.env.local)

### Production Needs
- 🔲 Authentication (JWT, NextAuth)
- 🔲 Authorization (RBAC)
- 🔲 Rate limiting (per IP, per user)
- 🔲 Input sanitization (XSS prevention)
- 🔲 HTTPS only
- 🔲 CORS configuration
- 🔲 API key management (for Twilio, etc.)
- 🔲 Audit logging
- 🔲 PII encryption (borrower data)
- 🔲 GDPR compliance (data deletion)

---

## Testing Strategy

### Unit Tests (Not Implemented Yet)
- Models (Mongoose schema validation)
- Utils (CSV parser, date helpers)
- LLM prompt generation

### Integration Tests
- API endpoints (request/response)
- Database operations (CRUD)
- Campaign execution flow

### E2E Tests
- Upload CSV → Create Campaign → Run → Chat
- Use Playwright or Cypress

---

## Future Enhancements

### Voice Integration
**How it would work:**
1. User calls in → Twilio captures call
2. STT (Speech-to-Text): Twilio / Deepgram
3. Feed transcript to same `generateMessage()` function
4. TTS (Text-to-Speech): ElevenLabs / Google TTS
5. Play audio response to borrower

**Code change:** Minimal! Just wrap LLM with STT/TTS.

### Multi-Language Support
- Add language detection
- Update prompts per language
- Use multilingual LLM

### Payment Integration
- Add Stripe / Razorpay links to messages
- Track payment status
- Auto-close accounts on payment

### Analytics
- Response rate by channel
- PTP conversion rate
- Time-to-resolution metrics
- Agent performance (if human handoff)

---

## Interview Talking Points

### Architecture Decisions

**Why Next.js API Routes?**
- ✅ Unified codebase (frontend + backend)
- ✅ Fast iteration for MVP
- ✅ Easy deployment (Vercel)
- ✅ TypeScript support
- ❌ Con: Harder to scale backend independently

**Why Ollama?**
- ✅ No API costs during development
- ✅ Data privacy (runs locally)
- ✅ Fast prototyping
- ✅ Easy to swap for OpenAI later
- ❌ Con: Slower than cloud LLMs

**Why MongoDB?**
- ✅ Flexible schema (easy to iterate)
- ✅ Good for documents (messages, borrowers)
- ✅ Excellent Node.js support
- ✅ Easy aggregations for dashboard

### What You Would Change

**For Production:**
1. Separate backend to microservices
2. Add authentication layer
3. Use cloud LLM (OpenAI GPT-4)
4. Implement message queue
5. Add comprehensive logging
6. Set up CI/CD pipeline

**For Scale:**
1. Horizontal scaling (load balancer)
2. Database read replicas
3. Caching layer (Redis)
4. CDN for assets
5. Monitoring & alerts

---

**This architecture is interview-ready and production-aware!** 🚀
