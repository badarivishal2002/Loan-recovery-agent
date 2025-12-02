# Finance Recovery Agent

AI Collections Text Agent - Riverline-style MVP

## Overview

A Next.js application that helps lenders manage overdue borrowers through AI-powered text communications (Email, WhatsApp, SMS).

## Features

- **Borrower Management**: Upload and manage borrower information
- **Campaign Management**: Create and run AI-powered collection campaigns
- **AI Conversations**: Chat with borrowers using LLM (Ollama)
- **Dashboard**: Track metrics like PTP, disputes, and response rates

## Tech Stack

- **Frontend & Backend**: Next.js 14 (App Router + API Routes)
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose
- **LLM**: Ollama (local)
- **Styling**: Custom CSS

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # Backend API routes
│   │   ├── borrowers/     # Borrower endpoints
│   │   ├── campaigns/     # Campaign endpoints
│   │   ├── messages/      # Message endpoints
│   │   └── stats/         # Dashboard stats
│   ├── borrowers/         # Borrower pages
│   ├── campaigns/         # Campaign pages
│   └── chat/              # Chat interface
├── components/            # React components
├── lib/                   # Utilities (DB, LLM)
├── models/                # MongoDB models
└── styles/                # Global styles
```

## Quick Start

**📖 See [SETUP.md](SETUP.md) for complete setup instructions**

### TL;DR

```bash
# 1. Install dependencies
npm install

# 2. Setup environment
cp .env.example .env.local
# Edit .env.local with your MongoDB URI

# 3. Start MongoDB
brew services start mongodb-community  # macOS

# 4. Install and start Ollama
brew install ollama
ollama serve
ollama pull llama3  # In another terminal

# 5. Run the app
npm run dev

# Open http://localhost:3000
```

### Prerequisites

1. **Node.js** (v18 or higher)
2. **MongoDB** (local or Atlas)
3. **Ollama** (for LLM)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   - Copy `.env.example` to `.env.local`
   - Update MongoDB URI
   - Update Ollama API URL

4. Install and run Ollama:
   ```bash
   # Install Ollama (macOS)
   brew install ollama

   # Start Ollama server
   ollama serve

   # Pull a model (e.g., llama3)
   ollama pull llama3
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000)

## Development Status

✅ **MVP Complete!** All 12 phases finished:

- [x] Phase 1: TypeScript project setup
- [x] Phase 2: MongoDB models (.model.ts)
- [x] Phase 3: Borrowers API (CRUD + CSV upload)
- [x] Phase 4: Campaigns API (create, run)
- [x] Phase 5: LLM integration (Ollama)
- [x] Phase 6: Messages API (conversation handling)
- [x] Phase 7: Stats/Dashboard API
- [x] Phase 8: Borrowers UI (upload, list, filters)
- [x] Phase 9: Campaigns UI (create, run campaigns)
- [x] Phase 10: Chat UI (conversation simulation)
- [x] Phase 11: Dashboard UI (live metrics)
- [x] Phase 12: Documentation

## Features Implemented

### Backend (API)
- ✅ Borrower CRUD operations
- ✅ CSV upload with validation
- ✅ Campaign creation and execution
- ✅ AI message generation (Ollama)
- ✅ Conversation simulation
- ✅ Real-time status updates
- ✅ Dashboard statistics

### Frontend (UI)
- ✅ Dashboard with live metrics
- ✅ Borrower management (list, upload, filter)
- ✅ Campaign management (create, run)
- ✅ Chat interface (simulate conversations)
- ✅ Responsive design
- ✅ Loading states and error handling

### AI Features
- ✅ Channel-aware message generation (Email/SMS/WhatsApp)
- ✅ Context-aware responses (uses conversation history)
- ✅ Action detection (ASK_INFO, CONFIRM_PLAN, REMIND_GENTLY, ESCALATE_HUMAN)
- ✅ Empathetic tone and professional language
- ✅ Fallback templates if LLM fails

## API Endpoints

### Borrowers
- `GET /api/borrowers` - List all borrowers
- `POST /api/borrowers` - Create borrower
- `POST /api/borrowers/upload` - Upload CSV
- `GET /api/borrowers/[id]` - Get borrower details

### Campaigns
- `GET /api/campaigns` - List campaigns
- `POST /api/campaigns` - Create campaign
- `POST /api/campaigns/[id]/run` - Run campaign

### Messages
- `GET /api/messages?borrowerId=xxx` - Get messages
- `POST /api/messages/incoming` - Simulate incoming message

### Stats
- `GET /api/stats` - Dashboard statistics

## License

MIT
