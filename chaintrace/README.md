# ChainTrace — PFA 4CIRR G5
## Écosystèmes de Confiance et Traçabilité via la Blockchain et les Contrats Intelligents
### EMSI 2025-2026 | Encadrant: M. Alihamdi Imam

---

## 📁 Project Structure

```
chaintrace/
├── contracts/                    ← Solidity smart contracts
│   ├── Traceability.sol          ← Main traceability logic
│   ├── Certification.sol         ← ECDSA-signed certificates
│   └── ChainAccessControl.sol    ← RBAC roles + rate limiting
├── scripts/
│   └── deploy.js                 ← Deploys all contracts
├── test/
│   └── ChainTrace.test.js        ← Contract unit tests
├── frontend/                     ← React.js app
│   └── src/
│       ├── context/Web3Context.jsx       ← MetaMask integration
│       ├── hooks/useTraceability.js      ← Contract calls
│       ├── hooks/useCybersecurity.js     ← ECDSA + RBAC + audit
│       ├── pages/Dashboard.jsx
│       ├── pages/Products.jsx
│       ├── pages/Traceability.jsx
│       ├── pages/Cybersecurity.jsx       ← Security features UI
│       ├── pages/Contracts.jsx
│       └── pages/Transactions.jsx
├── backend/                      ← Node.js REST API
│   └── src/
│       ├── index.js              ← Express server
│       ├── routes/products.js    ← Product endpoints
│       ├── routes/certificates.js← Certificate endpoints
│       ├── routes/audit.js       ← Audit log endpoints
│       ├── middleware/validate.js ← Input sanitization
│       └── utils/blockchain.js   ← ethers.js provider
├── hardhat.config.js
└── package.json
```

---

## 🚀 Step-by-Step Setup in VS Code

### Step 1 — Install Prerequisites

Download and install:
- **Node.js 18+**: https://nodejs.org
- **MetaMask** browser extension: https://metamask.io
- **VS Code**: https://code.visualstudio.com

Recommended VS Code extensions:
- Solidity (by Juan Blanco)
- ESLint
- Prettier

---

### Step 2 — Open Project in VS Code

```bash
# Open VS Code terminal (Ctrl + `)
cd chaintrace
```

---

### Step 3 — Install Root Dependencies (Hardhat)

```bash
# In the root chaintrace/ folder
npm install
```

---

### Step 4 — Compile Smart Contracts

```bash
npx hardhat compile
```

You should see: `Compiled 3 Solidity files successfully`

---

### Step 5 — Run Tests

```bash
npx hardhat test
```

You should see all tests passing ✅

---

### Step 6 — Start Local Blockchain (Terminal 1)

Open a **new terminal** in VS Code (click the + icon):

```bash
npx hardhat node
```

Keep this terminal open! It shows your local blockchain.
You will see 20 test accounts with 10000 ETH each.

---

### Step 7 — Deploy Contracts (Terminal 2)

Open **another new terminal**:

```bash
npx hardhat run scripts/deploy.js --network localhost
```

This will:
1. Deploy all 3 contracts
2. Save addresses to frontend/src/utils/contractAddresses.json
3. Copy ABIs to frontend/src/utils/abis/

---

### Step 8 — Install Frontend Dependencies (Terminal 3)

```bash
cd frontend
npm install
```

---

### Step 9 — Start Frontend

```bash
# Still in the frontend/ folder
npm start
```

Browser opens at: **http://localhost:3000**

---

### Step 10 — Install Backend Dependencies (Terminal 4)

```bash
# Open a new terminal
cd backend
npm install
```

---

### Step 11 — Start Backend

```bash
# Still in the backend/ folder
npm run dev
```

API available at: **http://localhost:5000**

---

### Step 12 — Connect MetaMask

1. Open MetaMask in your browser
2. Click Networks → Add Network → Add manually:
   - **Network Name**: Hardhat Local
   - **RPC URL**: http://127.0.0.1:8545
   - **Chain ID**: 31337
   - **Currency**: ETH
3. Click "Connect Wallet" in the app
4. Import a test account:
   - Click MetaMask → Import Account
   - Paste this private key (from hardhat node output):
     `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`

---

## 🔒 Cybersecurity Features

| Feature | Implementation | File |
|---------|---------------|------|
| ECDSA Signatures | ethers.js + Solidity ECDSA.sol | Certification.sol, useCybersecurity.js |
| Role-Based Access (RBAC) | OpenZeppelin AccessControl | ChainAccessControl.sol |
| Reentrancy Guard | OpenZeppelin ReentrancyGuard | Traceability.sol, Certification.sol |
| Rate Limiting (on-chain) | Custom modifier | ChainAccessControl.sol |
| Rate Limiting (API) | express-rate-limit | backend/src/index.js |
| Input Sanitization | Joi + custom sanitizer | backend/src/middleware/validate.js |
| Secure HTTP Headers | Helmet.js | backend/src/index.js |
| XSS Prevention | sanitizeInput() hook | frontend/src/hooks/useCybersecurity.js |
| Data Integrity | keccak256 hashing | Traceability.sol, Certification.sol |
| Immutable Audit Trail | Blockchain events | All contracts |

---

## 📡 Backend API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | /api/health | Server health check |
| GET    | /api/products | Get all products |
| GET    | /api/products/:id | Get product + history |
| POST   | /api/products | Register new product |
| PUT    | /api/products/status | Update product status |
| GET    | /api/products/:id/history | Get product history |
| POST   | /api/certificates | Issue certificate |
| GET    | /api/certificates/:id/verify | Verify certificate |
| DELETE | /api/certificates/:id | Revoke certificate |
| GET    | /api/audit/events | All blockchain events |
| GET    | /api/audit/stats | Summary statistics |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Blockchain | Ethereum (Hardhat local) |
| Smart Contracts | Solidity ^0.8.20 |
| Security Library | OpenZeppelin Contracts v5 |
| Frontend | React.js 18 + React Router |
| Blockchain Client | ethers.js v6 |
| Wallet | MetaMask |
| Backend | Node.js + Express |
| Validation | Joi |
| Security (API) | Helmet + express-rate-limit |
| Testing | Hardhat + Chai |
| Charts | Recharts |

---

## 👥 Authors — Binôme (see planning)

**Encadrant**: M. Alihamdi Imam  
**Filière**: 4CIRR G5  
**École**: EMSI — École Marocaine des Sciences de l'Ingénieur  
**Année**: 2025-2026
