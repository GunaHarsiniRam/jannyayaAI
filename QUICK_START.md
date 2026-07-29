# 🚀 JanNyaya AI - Quick Start Guide

## Prerequisites

Before running the application, ensure you have:

- ✅ Node.js >= 18
- ✅ Python >= 3.10
- ✅ MongoDB (running locally or Atlas connection)
- ✅ API Keys (Groq or OpenAI)

---

## 🔧 Setup Instructions

### 1. Backend Setup

```bash
# Navigate to backend
cd JanNyaya-AI/backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
# Edit backend/.env file with your API keys:
GROQ_API_KEY=your_groq_api_key_here
MONGODB_URL=mongodb://localhost:27017
```

### 2. Frontend Setup

```bash
# Navigate to frontend
cd JanNyaya-AI/frontend

# Install dependencies (if not already installed)
npm install

# Dependencies are already installed!
```

### 3. Start MongoDB

```bash
# Windows (if installed as service):
net start MongoDB

# Or start manually:
mongod --dbpath C:\data\db

# Linux/Mac:
sudo systemctl start mongod
```

---

## ▶️ Running the Application

### Start Backend Server

```bash
# From backend directory
cd JanNyaya-AI/backend

# Activate venv if not already active
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Start FastAPI server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend will run at: **http://localhost:8000**
API Docs: **http://localhost:8000/docs**

### Start Frontend Development Server

```bash
# From frontend directory (in a new terminal)
cd JanNyaya-AI/frontend

# Start Vite dev server
npm run dev
```

Frontend will run at: **http://localhost:5173**

---

## 🎯 First Time Setup

### 1. Register a User

1. Navigate to **http://localhost:5173**
2. Click **Register**
3. Fill in:
   - Name
   - Email
   - Password
   - Language preference
4. Click **Create Account**

### 2. Create Your First Case

1. After logging in, go to **My Cases**
2. Click **Create New Case**
3. Fill in:
   - Case title
   - Description
   - Category (Property, Labour, Consumer, etc.)
   - Location
4. Click **Create Case**

### 3. Upload Evidence

1. Go to **Evidence Vault**
2. Select your case from dropdown
3. Drag & drop files or click to browse
4. AI will automatically classify and score importance!

### 4. Try Voice Assistant

1. Go to **Voice Assistant**
2. Select language (English, Hindi, or Tamil)
3. Click the microphone button
4. Speak your legal question
5. AI will respond with voice!

### 5. Chat with Legal AI

1. Go to **Legal Assistant**
2. Type or select a suggested question
3. Get instant AI-powered legal guidance
4. View suggested next steps as professional cards

---

## 🔑 API Keys Setup

### Get FREE Groq API Key (Recommended)

1. Visit: https://console.groq.com
2. Sign up for free account
3. Navigate to API Keys section
4. Generate new API key
5. Copy and paste into `backend/.env`:
   ```
   GROQ_API_KEY=gsk_your_actual_key_here
   LLM_PROVIDER=groq
   LLM_MODEL=llama3-8b-8192
   ```

### Alternative: OpenAI API Key

1. Visit: https://platform.openai.com
2. Create account and add payment method
3. Generate API key
4. Copy and paste into `backend/.env`:
   ```
   OPENAI_API_KEY=sk-your_actual_key_here
   LLM_PROVIDER=openai
   LLM_MODEL=gpt-4o-mini
   ```

---

## ✅ Verify Everything Works

### Test Checklist

- [ ] Backend server starts without errors
- [ ] Frontend loads at localhost:5173
- [ ] Can register new user
- [ ] Can login
- [ ] Dashboard loads properly
- [ ] Dark navy sidebar visible
- [ ] Can create a case
- [ ] Evidence vault shows cases dropdown
- [ ] Can upload evidence file
- [ ] AI classifies evidence correctly
- [ ] Chat interface works
- [ ] Voice assistant records audio
- [ ] Voice transcription works
- [ ] AI responds to queries
- [ ] Suggested next steps show as cards (not bullets)
- [ ] All text is readable (no light colors)

---

## 🐛 Common Issues & Fixes

### Issue: "No Cases Found" in Evidence Vault

**Fix:** This is now fixed! The component automatically loads cases on mount.
If you still see this, make sure:
1. You've created at least one case
2. You're logged in
3. Backend API is running

### Issue: Voice Assistant Not Working

**Possible Causes:**
1. **Browser Compatibility** - Use Chrome or Edge (Safari has limited support)
2. **Microphone Permission** - Allow microphone access when prompted
3. **HTTPS Required** - For production, deploy with HTTPS

### Issue: AI Not Responding

**Check:**
1. API key is correctly set in `backend/.env`
2. No extra spaces or quotes around the key
3. API key has not expired
4. Backend logs for detailed error messages

### Issue: MongoDB Connection Failed

**Fix:**
1. Ensure MongoDB is running
2. Check connection string in `.env`
3. For Windows: `net start MongoDB`
4. Verify port 27017 is not blocked

### Issue: Frontend Won't Start

**Fix:**
```bash
# Clear node_modules and reinstall
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

---

## 🎨 Design System Colors

All colors are carefully chosen for maximum readability:

| Element | Color | Hex Code |
|---------|-------|----------|
| Primary | Navy | #0F172A |
| Accent | Blue | #2563EB |
| Success | Emerald | #10B981 |
| Warning | Amber | #F59E0B |
| Danger | Red | #DC2626 |
| Background | Light Gray | #F8FAFC |
| Cards | White | #FFFFFF |
| Text | Dark | #111827 |

**No light text on light backgrounds - everything is readable!**

---

## 📱 Browser Support

| Browser | Voice Assistant | Chat | Evidence | Overall |
|---------|----------------|------|----------|---------|
| Chrome | ✅ Full | ✅ Full | ✅ Full | ✅ |
| Edge | ✅ Full | ✅ Full | ✅ Full | ✅ |
| Firefox | ⚠️ Limited | ✅ Full | ✅ Full | ⚠️ |
| Safari | ⚠️ Limited | ✅ Full | ✅ Full | ⚠️ |

**Recommended:** Chrome or Edge for full feature support

---

## 🚀 Production Deployment

### Environment Variables

Update these for production in `backend/.env`:

```bash
APP_ENV=production
APP_DEBUG=False
SECRET_KEY=generate_a_strong_random_key_here
JWT_SECRET_KEY=generate_another_strong_key_here
MONGODB_URL=your_production_mongodb_url
ALLOWED_ORIGINS=https://your-domain.com
```

### Build Frontend

```bash
cd frontend
npm run build
# Output will be in frontend/dist
```

### Deploy Options

1. **Docker** (Recommended)
2. **Vercel** (Frontend) + **Railway** (Backend)
3. **Heroku**
4. **AWS EC2**
5. **DigitalOcean**

---

## 📚 Additional Resources

- **API Documentation:** http://localhost:8000/docs
- **Upgrade Summary:** See UPGRADE_SUMMARY.md
- **README:** See README.md

---

## 🆘 Need Help?

1. Check console logs (F12 in browser)
2. Check backend terminal output
3. Verify all environment variables are set
4. Ensure MongoDB is running
5. Test API endpoints at /docs

---

**You're all set! Enjoy using JanNyaya AI! 🎉**

*Built with ❤️ for Justice - Justice for Every Person*
