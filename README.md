# ⚖️ JanNyaya AI
### Intelligent Legal Empowerment and Crisis Support Platform

> *"Jan" (People) + "Nyaya" (Justice) — Justice for Every Person*

JanNyaya AI is a **production-grade, full-stack AI platform** that helps common people understand their legal rights, navigate legal procedures, analyze legal documents, and receive compassionate support during stressful legal situations — powered by **RAG**, **NLP**, and **Document Intelligence**.

> ⚠️ **Important Disclaimer:** JanNyaya AI provides legal awareness and information only. It is NOT a lawyer and does NOT provide legal advice for your specific situation. Always consult a qualified legal professional.

---

## 🎯 Core Features

| Feature | Description |
|---|---|
| 🤖 **AI Legal Rights Chatbot** | RAG-powered Q&A over Indian legal knowledge base |
| 📄 **Document Analyzer** | Upload contracts, notices, FIRs — AI extracts, summarizes, explains |
| ⚠️ **Legal Risk Scanner** | RED/YELLOW/GREEN clause-level risk classification |
| 🗓️ **Case Timeline Generator** | Natural language → structured legal timeline |
| 🗺️ **Legal Navigation Map** | Step-by-step action roadmap for your situation |
| 🕊️ **Innocence Support Module** | Guidance for people involved without intent |
| 🧠 **Mental Wellness Support** | Compassionate support during legal stress |
| 🌐 **Voice Assistant** | Whisper STT + TTS in English, Hindi, Tamil |
| 🔍 **Fake Notice Detector** | AI fraud detection on legal notices |
| 📁 **Case Management** | Organize documents, timelines, evidence |

---

## 🏗️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6 |
| **Backend** | Python FastAPI, Pydantic v2, async/await |
| **Database** | MongoDB (Motor async driver) |
| **Authentication** | JWT (access + refresh tokens), bcrypt |
| **AI / LLM** | LangChain, OpenAI GPT-4o-mini / Groq / Anthropic |
| **RAG Pipeline** | LangChain + ChromaDB / FAISS |
| **Embeddings** | OpenAI text-embedding-3-small / HuggingFace |
| **Document Processing** | PyPDF, python-docx, Tesseract OCR |
| **Speech** | OpenAI Whisper (STT), gTTS (TTS) |
| **Deployment** | Docker, Docker Compose, Nginx |

---

## 📁 Project Structure

```
JanNyaya-AI/
├── frontend/                    # React + Vite + Tailwind CSS
│   └── src/
│       ├── pages/               # 10 full UI pages
│       ├── components/layout/   # Sidebar, TopBar, ProtectedRoute
│       ├── context/             # AuthContext (JWT management)
│       ├── services/            # Axios API client + service functions
│       ├── hooks/               # useApi custom hook
│       └── utils/               # Helper functions
│
├── backend/                     # FastAPI application
│   ├── api/endpoints/           # auth, users, legal, documents, cases, wellness, voice
│   ├── models/                  # MongoDB Pydantic models
│   ├── schemas/                 # Request/Response Pydantic schemas
│   ├── services/                # Business logic layer
│   ├── utils/                   # JWT auth, file handling
│   └── config/                  # Settings (env vars), MongoDB connection
│
├── ai-engine/                   # AI/ML core
│   ├── rag/                     # RAG pipeline (retrieve → augment → generate)
│   ├── embeddings/              # Vector store (ChromaDB/FAISS) + ingest script
│   ├── document_processing/     # Document analyzer, OCR processor
│   ├── nlp/                     # Intent classifier, entity extractor
│   └── llm/                     # LLM client (OpenAI/Groq/Anthropic) + prompts
│
├── knowledge-base/              # Curated Indian legal knowledge corpus
│   ├── legal_acts/              # IPC, CrPC, property laws, labour laws
│   ├── procedures/              # FIR filing, court procedures
│   ├── case_laws/               # Landmark cases
│   └── faqs/                    # Common legal questions
│
├── database/seeds/              # Development seed data + demo user
└── deployment/                  # Docker, Nginx, startup scripts
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18
- Python >= 3.10
- MongoDB (local or Atlas)
- An LLM API key (OpenAI, Groq, or Anthropic)

### Windows (One-Click Start)
```
double-click: deployment\scripts\start.bat
```

### Manual Setup

#### 1. Backend Setup & Run
Open a VS Code PowerShell terminal and run:
```powershell
# Set UTF-8 encoding to avoid Windows emoji output errors
$env:PYTHONIOENCODING="utf-8"

# Navigate to backend directory
cd "C:\Users\rguna\Downloads\JanNyaya AI\JanNyaya-AI\backend"

# Start the uvicorn server
venv\Scripts\python.exe -u -m uvicorn main:app --reload --port 8000
```

#### 2. Frontend Setup & Run
Open a separate VS Code terminal and run:
```powershell
# Navigate to frontend directory
cd "C:\Users\rguna\Downloads\JanNyaya AI\JanNyaya-AI\frontend"

# Make sure you have a .env file containing the backend endpoint:
# VITE_API_BASE_URL=http://localhost:8000
# VITE_APP_NAME=JanNyaya AI

# Start the React/Vite development server
npm run dev
```

#### 3. Seed Demo Data (Required for demo login)
Open a VS Code terminal and run:
```powershell
# Navigate to backend directory
cd "C:\Users\rguna\Downloads\JanNyaya AI\JanNyaya-AI\backend"

# Run seed data script with UTF-8 encoding enabled
$env:PYTHONIOENCODING="utf-8"
venv\Scripts\python.exe ..\database\seeds\seed_data.py

# Demo login credentials:
# Email: demo@jannyaya.ai
# Password: demo1234
```

#### 4. Ingest Legal Knowledge Base (Optional — one-time)
If you add custom `.txt` or `.md` files to the `knowledge-base` directory, run:
```powershell
cd "backend"
$env:PYTHONIOENCODING="utf-8"
venv\Scripts\python.exe ..\ai-engine\embeddings\ingest.py
```

---

## 🔐 Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in:

```env
# Required for AI features
OPENAI_API_KEY=sk-...           # OR use Groq/Anthropic
LLM_PROVIDER=openai             # openai | groq | anthropic
LLM_MODEL=gpt-4o-mini

# Required for database
MONGODB_URL=mongodb://localhost:27017

# Required for auth security
JWT_SECRET_KEY=your-secure-random-key
SECRET_KEY=another-secure-key
```

**Using Groq (free tier available):**
```env
LLM_PROVIDER=groq
GROQ_API_KEY=gsk_...
LLM_MODEL=llama3-8b-8192
```

---

## 🌐 API Endpoints

Once running, visit `http://localhost:8000/docs` for interactive Swagger UI.

| Endpoint | Description |
|---|---|
| `POST /api/v1/auth/register` | Create account |
| `POST /api/v1/auth/login` | Get JWT tokens |
| `POST /api/v1/legal/query` | RAG legal chatbot |
| `POST /api/v1/legal/risk-scan` | Document risk scanner |
| `POST /api/v1/legal/timeline` | Case timeline generator |
| `POST /api/v1/legal/navigation-map` | Legal navigation map |
| `POST /api/v1/legal/innocence-support` | Innocence support analysis |
| `POST /api/v1/documents/upload` | Upload legal document |
| `GET /api/v1/documents/{id}` | Get analysis results |
| `POST /api/v1/wellness/support` | Mental wellness support |
| `POST /api/v1/voice/query` | Voice query (audio → text → AI → text) |
| `POST /api/v1/voice/tts` | Text to speech |
| `POST /api/v1/cases/` | Create legal case |
| `GET /api/v1/cases/` | List user's cases |

---

## 🐳 Docker Deployment

```bash
cd deployment/docker
docker-compose up --build
```

Services:
- Frontend: `http://localhost:3000`
- Backend:  `http://localhost:8000`
- MongoDB:  `localhost:27017`

---

## 🧠 Extending the Knowledge Base

Add `.txt` or `.md` files to any `knowledge-base/` subdirectory, then re-run the ingest script:

```bash
# Add files to:
# knowledge-base/legal_acts/
# knowledge-base/procedures/
# knowledge-base/faqs/
# knowledge-base/case_laws/

python ai-engine/embeddings/ingest.py
```

---

## 🌟 Supported LLM Providers

| Provider | Models | Notes |
|---|---|---|
| OpenAI | gpt-4o-mini, gpt-4o | Best quality |
| Groq | llama3-8b-8192, mixtral | Free tier, fast |
| Anthropic | claude-3-haiku | Good for documents |

---

## 📄 License

MIT License — Built for social impact, hackathons, and final-year engineering projects.

---

*⚖️ JanNyaya AI — Empowering every citizen with legal knowledge*
*Built with compassion for people who need justice, not confusion.*
