# 🚀 START HERE - Complete Setup Guide

## Current Status

| Component | Status | Action |
|-----------|--------|--------|
| **Node.js** | ✅ Installed | Ready |
| **npm packages** | ✅ Installed | Ready |
| **Ollama** | ⏳ Downloading model (10%) | Wait 3 min |
| **MongoDB** | ❌ Not installed | **Run command below** |

---

## Step 1: Install MongoDB (2-3 minutes)

Open a **new terminal** and run this script:

```bash
cd "/Users/badarivishal1428/projects/Finace-recovery- agent"
./setup-mongodb.sh
```

This will:
- Install MongoDB Community Edition (v7.0)
- Start MongoDB service
- Verify it's running

**Wait for it to complete** before proceeding.

---

## Step 2: Wait for Ollama (Currently at 10%)

The llama3 model is downloading in the background.

**Check progress:**
```bash
ollama list
```

**When done, you'll see:**
```
NAME            ID          SIZE   MODIFIED
llama3:latest   6a0746...   4.7 GB  X seconds ago
```

**Test it:**
```bash
ollama run llama3 "Say hello"
```

---

## Step 3: Verify Everything is Running

Run this command to check all services:

```bash
# Check MongoDB
mongosh --eval "db.version()"

# Check Ollama
curl http://localhost:11434/api/tags

# Both should respond without errors
```

---

## Step 4: Start the App!

Once MongoDB and Ollama are ready:

```bash
cd "/Users/badarivishal1428/projects/Finace-recovery- agent"
npm run dev
```

Open: **http://localhost:3000**

---

## Step 5: Test the Complete Flow

### 5.1 Upload Borrowers
1. Go to http://localhost:3000/borrowers
2. Click **"Upload CSV"**
3. Select the file: `sample-borrowers.csv`
4. ✅ Should see 8 borrowers

### 5.2 Create & Run Campaign
1. Go to http://localhost:3000/campaigns
2. Click **"Create Campaign"**
   - Name: "Test Campaign"
   - Min Days: 30
   - Max Days: 90
3. Click **"Run Campaign"**
4. ⏳ Wait ~20 seconds (AI generating messages)
5. ✅ Should see "Generated 6 messages for 6 borrowers"

### 5.3 Chat with AI
1. Go to http://localhost:3000/borrowers
2. Click **"Chat"** on John Doe
3. Type: "I lost my job. Can I pay $200/week?"
4. Click **"Send as Borrower"**
5. ⏳ Wait ~5-10 seconds
6. ✅ AI should respond empathetically!

### 5.4 Check Dashboard
1. Go to http://localhost:3000
2. ✅ See updated stats:
   - Total: 8
   - Contacted: 6
   - PTP: 1 (from chat)

---

## 🐛 Troubleshooting

### MongoDB not connecting?

```bash
# Check if running
mongosh

# If fails, restart:
brew services restart mongodb-community@7.0
```

### Ollama slow/not responding?

```bash
# Check status
curl http://localhost:11434/api/tags

# Restart if needed
pkill ollama
ollama serve
```

### Port 3000 already in use?

```bash
# Kill the process
lsof -ti:3000 | xargs kill
```

---

## 📊 What You're Building

**Finance Recovery Agent** - AI-powered debt collection system:
- Upload borrowers via CSV
- Create campaigns with filters
- AI generates personalized messages (Email/WhatsApp/SMS)
- Chat simulation with empathetic AI responses
- Live dashboard with metrics

---

## ⏱️ Timeline

**Right now:**
- Ollama: ⏳ 3 minutes (downloading model)
- MongoDB: ⏳ 2 minutes (install + start)
- **Total: ~5 minutes until ready!**

---

## 🎯 Quick Commands Reference

```bash
# MongoDB
mongosh                                    # Connect to MongoDB
brew services list                          # Check service status
brew services stop mongodb-community@7.0    # Stop MongoDB

# Ollama
ollama list                                 # List installed models
ollama run llama3                           # Test model
ollama serve                                # Start Ollama

# App
npm run dev                                 # Start development server
npm run type-check                          # Check TypeScript
npm run build                               # Build for production
```

---

## 📚 Documentation

- **[QUICKSTART.md](QUICKSTART.md)** - 5-minute quick start
- **[SETUP.md](SETUP.md)** - Detailed setup guide
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Technical deep dive
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Complete overview
- **[OLLAMA_SETUP.md](OLLAMA_SETUP.md)** - Ollama-specific guide

---

## ✅ Next Step: Install MongoDB

**Run this command now:**

```bash
./setup-mongodb.sh
```

Then wait for Ollama to finish downloading, and you're ready to go! 🚀
