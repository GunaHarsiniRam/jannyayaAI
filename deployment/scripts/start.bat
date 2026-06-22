@echo off
echo ====================================================
echo  JanNyaya AI - Windows Quick Start
echo ====================================================

echo.
echo [1/4] Setting up Python backend...
cd backend
python -m venv venv
call venv\Scripts\activate
pip install -r requirements.txt
if not exist .env (copy .env.example .env)
cd ..

echo.
echo [2/4] Installing frontend dependencies...
cd frontend
call npm install --legacy-peer-deps
cd ..

echo.
echo [3/4] Starting FastAPI backend (port 8000)...
start "JanNyaya Backend" cmd /k "cd backend && venv\Scripts\activate && uvicorn main:app --reload --port 8000"

echo.
echo [4/4] Starting React frontend (port 3000)...
start "JanNyaya Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ====================================================
echo  JanNyaya AI is starting!
echo  Frontend:  http://localhost:3000
echo  Backend:   http://localhost:8000
echo  API Docs:  http://localhost:8000/docs
echo ====================================================
echo.
echo NOTE: Edit backend\.env with your API keys before using AI features.
pause
