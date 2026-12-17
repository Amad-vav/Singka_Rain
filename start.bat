@echo off
start "SingkaRain Back-End (FastAPI)" cmd /k ".venv\Scripts\python.exe -m uvicorn backend.main:app --reload --port 8000"
start "SingkaRain Front-End (Vite)" cmd /k "cd frontend && npm run dev"
