#!/bin/bash
# JanNyaya AI — Quick Start Script (Linux/Mac)
set -e

echo "🚀 Starting JanNyaya AI..."

# Backend
echo "📦 Setting up backend..."
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp -n .env.example .env || true
echo "✅ Backend dependencies installed"

# Ingest knowledge base
echo "📚 Ingesting legal knowledge base..."
python -c "
import sys
sys.path.insert(0, '.')
sys.path.insert(0, '../ai-engine')
from ai_engine.embeddings.ingest import ingest_knowledge_base
ingest_knowledge_base()
" 2>/dev/null || echo "⚠️  Skipping KB ingest (configure API keys first)"

# Start backend
echo "🔌 Starting FastAPI backend on port 8000..."
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!
cd ..

# Frontend
echo "📦 Setting up frontend..."
cd frontend
npm install --legacy-peer-deps
echo "⚛️  Starting React frontend on port 3000..."
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ JanNyaya AI is running!"
echo "   Frontend:  http://localhost:3000"
echo "   Backend:   http://localhost:8000"
echo "   API Docs:  http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop all services"
wait $BACKEND_PID $FRONTEND_PID
