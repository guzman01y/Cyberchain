# Cybersecurity Integration Guide
## ChainTrace PFA — EMSI 2025-2026

---

## Security Architecture

```
USER (Browser)
     │
     ▼
┌──────────────────────────────────────┐
│  FRONTEND (React)                    │
│  ✓ Input sanitization (XSS)          │
│  ✓ ECDSA signing via MetaMask        │
│  ✓ Wallet auth (no passwords)        │
└────────────────┬─────────────────────┘
                 │ HTTP (axios)
                 ▼
┌──────────────────────────────────────┐
│  BACKEND (Node.js + Express)         │
│  ✓ Helmet.js (secure HTTP headers)   │
│  ✓ Rate limiting (100 req/15min)     │
│  ✓ Joi input validation              │
│  ✓ Body size limit (50kb)            │
│  ✓ CORS restriction                  │
└────────────────┬─────────────────────┘
                 │ ethers.js RPC
                 ▼
┌──────────────────────────────────────┐
│  BLOCKCHAIN (Ethereum / Hardhat)     │
│  ✓ RBAC — AccessControl roles        │
│  ✓ ReentrancyGuard                   │
│  ✓ ECDSA signature verification      │
│  ✓ On-chain rate limiting            │
│  ✓ keccak256 data integrity          │
│  ✓ Immutable audit trail             │
└──────────────────────────────────────┘
```

---

## Threat → Countermeasure Table

| Threat | Attack Type | Countermeasure | File |
|--------|-------------|----------------|------|
| Unauthorized product registration | Access control | RBAC PRODUCER_ROLE | ChainAccessControl.sol |
| Fake certificate issuance | Forgery | ECDSA signature verification | Certification.sol |
| Reentrancy attack | Smart contract exploit | nonReentrant modifier | Traceability.sol |
| API flood / DoS | Denial of Service | express-rate-limit + on-chain rateLimit | index.js, ChainAccessControl.sol |
| XSS injection via product name | Cross-Site Scripting | sanitizeInput() strips tags | useCybersecurity.js |
| Invalid API payloads | Injection | Joi schema validation | validate.js |
| History tampering | Data integrity | keccak256 hash per entry | Traceability.sol |
| Clickjacking / MIME sniff | HTTP attacks | Helmet.js headers | index.js |
| Private key exposure | Credential leak | .env + .gitignore | .env |
| Unauthorized role assignment | Privilege escalation | onlyRole(ADMIN_ROLE) | ChainAccessControl.sol |
