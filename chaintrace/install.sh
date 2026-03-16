#!/bin/bash
echo "============================================"
echo "  ChainTrace - PFA 4CIRR G5 - EMSI"
echo "  Auto Setup Script (Mac/Linux)"
echo "============================================"
echo ""

echo "[1/4] Installing root dependencies (Hardhat)..."
npm install || { echo "ERROR: Root install failed"; exit 1; }

echo ""
echo "[2/4] Installing frontend dependencies..."
cd frontend && npm install || { echo "ERROR: Frontend install failed"; exit 1; }
cd ..

echo ""
echo "[3/4] Installing backend dependencies..."
cd backend && npm install || { echo "ERROR: Backend install failed"; exit 1; }
cd ..

echo ""
echo "[4/4] Compiling smart contracts..."
npx hardhat compile || { echo "ERROR: Compilation failed"; exit 1; }

echo ""
echo "============================================"
echo "  SUCCESS! Setup complete."
echo ""
echo "  Next steps:"
echo "  1. Terminal 1: npx hardhat node"
echo "  2. Terminal 2: npx hardhat run scripts/deploy.js --network localhost"
echo "  3. Terminal 3: cd backend && npm run dev"
echo "  4. Terminal 4: cd frontend && npm start"
echo "============================================"
