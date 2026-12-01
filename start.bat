@echo off
echo ===================================================
echo   Starting BookStore Admin Application Development
echo ===================================================
echo.

:: Start Backend in a new window
echo Starting Backend Server on Port 1000...
start "BookStore Backend" cmd /k "cd backend && node app.js"

:: Start Frontend in a new window
echo Starting Frontend Development Server...
start "BookStore Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo Both servers have been launched in separate console windows!
echo Feel free to close this window.
echo.
pause
