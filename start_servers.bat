@echo off
echo Starting Full-Stack Student Management System...

:: Start the Python Backend Server in a new window
echo Starting Backend...
start "Backend Server" cmd /k "cd backend && .\venv\Scripts\activate && python run.py"

:: Start the React Frontend in a new window
echo Starting Frontend...
start "Frontend Server" cmd /k "cd frontend && npm run dev"

echo Both servers are starting up!
