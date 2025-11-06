@echo off
echo ===============================================
echo      EchoVerse - AI Voice Platform
echo      (Python Backend Edition)
echo ===============================================
echo.

echo Starting Python backend server...
start cmd /k "cd backend_python && pip install -r requirements.txt && python main.py"

timeout /t 5 /nobreak > nul

echo Starting frontend...
start cmd /k "cd frontend && npm install && npm run dev"

echo.
echo ===============================================
echo      Services are starting...
echo      Backend:  http://localhost:8000
echo      Frontend: http://localhost:5173
echo      API Docs: http://localhost:8000/docs
echo ===============================================
echo.
echo Press any key to stop all services...
pause > nul

echo Stopping services...
taskkill /f /im python.exe 2>nul
taskkill /f /im node.exe 2>nul
echo All services stopped.
pause
