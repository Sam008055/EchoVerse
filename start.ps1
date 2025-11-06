Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "     EchoVerse - AI Voice Platform" -ForegroundColor Green
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""

# Start Python backend server
Write-Host "Starting Python backend server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend_python; python -m pip install -r requirements.txt --quiet; python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000"

# Wait for backend to start
Start-Sleep -Seconds 5

# Start frontend
Write-Host "Starting frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm install; npm run dev"

Write-Host ""
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "     Services are starting..." -ForegroundColor Green
Write-Host "     Backend: http://localhost:8000" -ForegroundColor White
Write-Host "     Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press any key to stop all services..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# Stop Node processes
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
Write-Host "All services stopped." -ForegroundColor Green
