@echo off
echo ============================================
echo   ChainTrace - PFA 4CIRR G5 - EMSI
echo   Auto Setup Script
echo ============================================
echo.

echo [1/4] Installing root dependencies (Hardhat)...
call npm install
if %errorlevel% neq 0 ( echo ERROR: Root install failed & pause & exit /b 1 )

echo.
echo [2/4] Installing frontend dependencies...
cd frontend
call npm install
if %errorlevel% neq 0 ( echo ERROR: Frontend install failed & pause & exit /b 1 )
cd ..

echo.
echo [3/4] Installing backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 ( echo ERROR: Backend install failed & pause & exit /b 1 )
cd ..

echo.
echo [4/4] Compiling smart contracts...
call npx hardhat compile
if %errorlevel% neq 0 ( echo ERROR: Compilation failed & pause & exit /b 1 )

echo.
echo ============================================
echo   SUCCESS! All dependencies installed.
echo ============================================
echo.
echo Next steps:
echo   1. Run: start-all.bat
echo   2. Open MetaMask and connect to localhost:8545 (Chain ID: 31337)
echo   3. Open http://localhost:3000
echo.
pause
