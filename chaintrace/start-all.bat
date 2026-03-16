@echo off
echo ============================================
echo   ChainTrace - Starting All Services
echo ============================================
echo.
echo This will open 3 terminal windows:
echo   Terminal 1: Hardhat local blockchain (port 8545)
echo   Terminal 2: Backend API server      (port 5000)
echo   Terminal 3: React frontend          (port 3000)
echo.
echo IMPORTANT: Wait for Terminal 1 to show accounts
echo           before running deploy.bat
echo.
pause

echo Starting Hardhat blockchain node...
start "Hardhat Node" cmd /k "npx hardhat node"

timeout /t 3 /nobreak > nul

echo Starting Backend API...
start "Backend API" cmd /k "cd backend && npm run dev"

timeout /t 2 /nobreak > nul

echo Starting Frontend...
start "Frontend" cmd /k "cd frontend && npm start"

echo.
echo ============================================
echo   All services starting...
echo   Now run deploy.bat to deploy contracts!
echo ============================================
pause
