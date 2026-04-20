@echo off
echo ==========================================
echo   ComfyUI App - Installation Script
echo ==========================================

cd /D "%~dp0"

echo [1/3] Setting up Python Virtual Environment...
cd backend
if not exist "venv\Scripts\activate.bat" (
    python -m venv venv
)
call venv\Scripts\activate.bat

echo [2/3] Installing Python dependencies...
python -m pip install --upgrade pip
pip install -r requirements.txt
cd ..

echo [3/3] Installing Frontend dependencies...
cd frontend
call npm install
cd ..

echo.
echo ==========================================
echo   Installation Complete!
echo   You can now run start.bat
echo ==========================================
pause
