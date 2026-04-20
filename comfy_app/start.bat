@echo off
echo ==========================================
echo   Starting ComfyUI Web App
echo ==========================================

cd /D "%~dp0"

:: Check if installation was run
if not exist "backend\venv\Scripts\activate.bat" (
    echo Error: Python virtual environment not found!
    echo Please run install.bat first.
    pause
    exit /b 1
)

if not exist "frontend\node_modules" (
    echo Error: Frontend node_modules not found!
    echo Please run install.bat first.
    pause
    exit /b 1
)

:: Start Backend in a new terminal window
echo Starting FastAPI Backend on Port 8000...
start "ComfyUI Backend Server" cmd /k "cd backend && call venv\Scripts\activate.bat && uvicorn main:app --reload --host 0.0.0.0 --port 8000"

:: Start Frontend in a new terminal window
echo Starting Vite Frontend...
start "ComfyUI Frontend Server" cmd /k "cd frontend && npm run dev"

echo.
echo ==========================================
echo Servers are launching in separate windows!
echo.
echo 1. Wait a few seconds for the frontend to initialize.
echo 2. Open your browser to http://localhost:5173
echo 3. Ensure your local ComfyUI server is running on port 8188!
echo.
echo Close these windows when you're done to shut down the servers.
echo ==========================================
pause
