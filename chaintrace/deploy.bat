@echo off
echo ============================================
echo   ChainTrace - Deploying Smart Contracts
echo ============================================
echo.
echo Make sure Hardhat node is running first!
echo (Terminal with "npx hardhat node" must be open)
echo.
pause

echo Deploying contracts to localhost...
call npx hardhat run scripts/deploy.js --network localhost

if %errorlevel% neq 0 (
  echo.
  echo ERROR: Deployment failed!
  echo Make sure "npx hardhat node" is running in another terminal.
  pause
  exit /b 1
)

echo.
echo ============================================
echo   Contracts deployed successfully!
echo   Open http://localhost:3000 and connect MetaMask
echo ============================================
pause
