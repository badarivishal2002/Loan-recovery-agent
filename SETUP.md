# Setup Guide - Finance Recovery Agent

Complete step-by-step guide to run the AI Collections Text Agent locally.

---

## Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
2. **MongoDB** - Choose one:
   - Local: [Download MongoDB Community](https://www.mongodb.com/try/download/community)
   - Cloud: [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (Free tier available)
3. **Ollama** - For AI/LLM - [Download](https://ollama.ai/)

---

## Step 1: Install Dependencies

```bash
cd "/Users/badarivishal1428/projects/Finace-recovery- agent"
npm install
```

---

## Step 2: Setup MongoDB

### Option A: Local MongoDB

1. Start MongoDB service:
   ```bash
   # macOS
   brew services start mongodb-community

   # Linux
   sudo systemctl start mongod

   # Windows
   net start MongoDB
   ```

2. Verify it's running:
   ```bash
   mongosh
   # Should connect to mongodb://localhost:27017
   ```

### Option B: MongoDB Atlas (Cloud)

1. Create free account at https://www.mongodb.com/cloud/atlas
2. Create a cluster (free M0 tier)
3. Get connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)
4. Whitelist your IP address (or use 0.0.0.0/0 for development)

---

## Step 3: Setup Ollama (LLM)

1. **Install Ollama:**
   ```bash
   # macOS
   brew install ollama

   # Or download from https://ollama.ai/download
   ```

2. **Start Ollama server:**
   ```bash
   ollama serve
   ```
   (This should run on http://localhost:11434)

3. **Pull a model** (in a new terminal):
   ```bash
   # Recommended: Llama 3 (4.7GB)
   ollama pull llama3

   # Alternative options:
   # ollama pull qwen:1.8b     # Smaller, faster
   # ollama pull phi           # Lightweight
   # ollama pull mistral       # Good balance
   ```

4. **Verify Ollama is running:**
   ```bash
   curl http://localhost:11434/api/tags
   # Should return JSON with installed models
   ```

---

## Step 4: Configure Environment Variables

1. **Copy the example env file:**
   ```bash
   cp .env.example .env.local
   ```

2. **Edit `.env.local`** with your values:
   ```env
   # MongoDB Configuration
   MONGODB_URI=mongodb://localhost:27017/finance-recovery-agent
   # OR for Atlas:
   # MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/finance-recovery-agent

   # Ollama LLM Configuration
   OLLAMA_API_URL=http://localhost:11434

   # App Configuration
   NODE_ENV=development
   PORT=3000
   ```

---

## Step 5: Run the Application

```bash
npm run dev
```

The app will start at **http://localhost:3000**

You should see:
```
✓ Ready in 2.5s
○ Local:        http://localhost:3000
✓ MongoDB connected successfully
```

---

## Step 6: Test the Application

### 6.1 Upload Borrowers

1. Go to http://localhost:3000/borrowers
2. Click **"Upload CSV"**
3. Use this sample CSV content:

```csv
name,phone,email,amountDue,daysOverdue,preferredChannel,riskScore
John Doe,+1234567890,john@example.com,1500,45,WHATSAPP,3
Jane Smith,+1987654321,jane@example.com,2500,60,EMAIL,4
Mike Johnson,+1122334455,mike@example.com,3000,30,SMS,2
Sarah Williams,+1555666777,sarah@example.com,1200,90,WHATSAPP,5
```

4. You should see "Successfully uploaded 4 borrowers"

### 6.2 Create Campaign

1. Go to http://localhost:3000/campaigns
2. Click **"Create Campaign"**
3. Fill in:
   - Name: "30-90 Days Overdue Reminder"
   - Channel: WhatsApp
   - Min Days Overdue: 30
   - Max Days Overdue: 90
4. Click **"Create Campaign"**

### 6.3 Run Campaign

1. On the campaign card, click **"Run Campaign"**
2. Wait for completion (should take 10-30 seconds)
3. You should see: "Generated X messages for X borrowers"

### 6.4 Check Dashboard

1. Go to http://localhost:3000
2. You should see updated stats:
   - Total Borrowers: 4
   - Contacted: 4
   - Status breakdown

### 6.5 Simulate Conversation

1. Go to http://localhost:3000/borrowers
2. Click **"Chat"** on any borrower
3. In the input box, type a borrower response:
   ```
   I can pay $500 next week. Can we set up a payment plan?
   ```
4. Click **"Send as Borrower"**
5. The AI will automatically generate a reply!

---

## Troubleshooting

### MongoDB Connection Error

**Error:** `MongoDB connection error: connect ECONNREFUSED`

**Solution:**
- Verify MongoDB is running: `mongosh`
- Check MONGODB_URI in `.env.local`
- For Atlas: Check IP whitelist and credentials

### Ollama Not Responding

**Error:** `Error generating message with LLM: connect ECONNREFUSED`

**Solution:**
- Start Ollama: `ollama serve`
- Verify: `curl http://localhost:11434/api/tags`
- Make sure you pulled a model: `ollama pull llama3`

**Fallback:** The app will use template messages if Ollama fails

### Port 3000 Already in Use

**Solution:**
```bash
# Kill the process on port 3000
lsof -ti:3000 | xargs kill

# Or use a different port
PORT=3001 npm run dev
```

### TypeScript Errors

**Solution:**
```bash
# Check for type errors
npm run type-check

# Usually can be ignored during development
# Build will catch critical issues
```

---

## Verify Everything Works

Run this quick checklist:

- [ ] MongoDB connected (check terminal logs)
- [ ] Ollama running (check `curl http://localhost:11434/api/tags`)
- [ ] App running at http://localhost:3000
- [ ] Can upload CSV borrowers
- [ ] Can create campaign
- [ ] Can run campaign (generates messages)
- [ ] Can chat with borrower (AI responds)
- [ ] Dashboard shows live stats

---

## Next Steps

### Production Deployment

For production, you'll need:

1. **Deploy Frontend + API:** Vercel (recommended)
   ```bash
   npm run build
   # Deploy to Vercel
   ```

2. **Database:** MongoDB Atlas (managed)

3. **LLM:**
   - Self-hosted Ollama on cloud (AWS/GCP)
   - OR switch to OpenAI API (requires code changes)

4. **Environment Variables:** Set in Vercel dashboard

### Add Real Channels

To send actual messages (not simulation):

1. **WhatsApp:** Integrate Twilio or Meta WhatsApp Business API
2. **SMS:** Integrate Twilio SMS
3. **Email:** Integrate SendGrid or Amazon SES

### Scale the LLM

For better performance:

1. Use a more powerful Ollama model
2. Switch to cloud LLM (OpenAI GPT-4, Anthropic Claude)
3. Fine-tune your own model on collections data

---

## Support

If you encounter issues:

1. Check the terminal logs for errors
2. Verify all prerequisites are installed
3. Review this guide step-by-step
4. Check MongoDB and Ollama are running

---

## Demo Flow (For Interviews)

**Show this flow to demonstrate the system:**

1. **Dashboard** → Show empty state
2. **Upload CSV** → Upload 4-5 sample borrowers
3. **Dashboard** → Show updated stats
4. **Create Campaign** → "30-60 days overdue"
5. **Run Campaign** → Generate AI messages
6. **Borrowers List** → Show contacted status
7. **Chat** → Simulate borrower reply
8. **AI Response** → Show empathetic AI reply
9. **Dashboard** → Show updated PTP/Dispute stats

**Explain:**
- "This is text-only MVP"
- "Same AI brain can power voice with STT/TTS"
- "Currently using local Ollama, can switch to OpenAI"
- "Messages are simulated, ready for Twilio/WhatsApp API integration"

---

**You're all set! 🚀**
