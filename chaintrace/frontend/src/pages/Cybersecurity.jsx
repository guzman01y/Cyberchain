import React, { useState } from "react";
import { useCybersecurity } from "../hooks/useCybersecurity";
import { useWeb3 } from "../context/Web3Context";

const ROLES = ["ADMIN_ROLE","PRODUCER_ROLE","TRANSPORTER_ROLE","AUDITOR_ROLE","REGULATOR_ROLE"];
const CERT_TYPES = ["ISO 9001","CE Marking","Halal","Organic","FDA Approved","Custom"];

export default function Cybersecurity() {
  const { isConnected, account } = useWeb3();
  const { issueCertificate, verifyCertificate, assignRole, checkRoles,
          validateAddress, sanitizeInput, auditLog, loading } = useCybersecurity();

  // Certificate state
  const [certForm, setCertForm] = useState({ productId:"", certType:"ISO 9001", ipfsDocHash:"", validDays:"365" });
  const [verifyCertId, setVerifyCertId] = useState("");
  const [verifyResult, setVerifyResult] = useState(null);

  // Role state
  const [roleAddr,  setRoleAddr]  = useState("");
  const [roleName,  setRoleName]  = useState("PRODUCER_ROLE");
  const [roleCheck, setRoleCheck] = useState(null);
  const [checkAddr, setCheckAddr] = useState("");

  const handleIssueCert = async (e) => {
    e.preventDefault();
    await issueCertificate(
      Number(certForm.productId),
      certForm.certType,
      sanitizeInput(certForm.ipfsDocHash),
      Number(certForm.validDays)
    );
    setCertForm({ productId:"", certType:"ISO 9001", ipfsDocHash:"", validDays:"365" });
  };

  const handleVerify = async () => {
    if (!verifyCertId) return;
    const result = await verifyCertificate(Number(verifyCertId));
    setVerifyResult(result);
  };

  const handleAssignRole = async (e) => {
    e.preventDefault();
    if (!validateAddress(roleAddr)) { alert("Invalid Ethereum address"); return; }
    await assignRole(roleAddr, roleName);
    setRoleAddr("");
  };

  const handleCheckRoles = async () => {
    if (!validateAddress(checkAddr)) { alert("Invalid Ethereum address"); return; }
    const r = await checkRoles(checkAddr);
    setRoleCheck(r);
  };

  return (
    <div>
      <h1 className="section-title">Cybersecurity</h1>

      <div className="alert alert-info" style={{ marginBottom: 16 }}>
        This page demonstrates how cybersecurity is integrated: ECDSA digital signatures, role-based access control (RBAC), input sanitization, and on-chain audit logging.
      </div>

      {/* ── Security Features Overview ──────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 16 }}>
        {[
          { icon: "🔐", label: "ECDSA Signatures", desc: "Every certificate is signed with your private key", color: "#8b5cf6" },
          { icon: "🛡️", label: "RBAC Access Control", desc: "5 roles: Admin, Producer, Transporter, Auditor, Regulator", color: "#10b981" },
          { icon: "🔒", label: "Reentrancy Guard", desc: "OpenZeppelin protection on all state-changing functions", color: "#3b82f6" },
          { icon: "📋", label: "Audit Log", desc: "Every action logged locally + on-chain events", color: "#f59e0b" },
        ].map(f => (
          <div key={f.label} className="card" style={{ borderLeft: `3px solid ${f.color}` }}>
            <div style={{ fontSize: 22, marginBottom: 8 }}>{f.icon}</div>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{f.label}</div>
            <div className="text-sm text-muted">{f.desc}</div>
          </div>
        ))}
      </div>

      <div className="card-grid">

        {/* ── Issue Certificate ────────────────────────────────────────── */}
        <div className="card">
          <div className="card-title">Issue Certificate (ECDSA Signed)</div>
          <div className="alert alert-info" style={{ marginBottom: 12, fontSize: 12 }}>
            When you click "Issue Certificate", MetaMask will ask you to sign a message with your private key. The signature is verified on-chain by the smart contract.
          </div>
          <form onSubmit={handleIssueCert}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Product ID</label>
                <input type="number" min="1" value={certForm.productId} onChange={e => setCertForm({...certForm, productId: e.target.value})} placeholder="1" required />
              </div>
              <div className="form-group">
                <label className="form-label">Certificate Type</label>
                <select value={certForm.certType} onChange={e => setCertForm({...certForm, certType: e.target.value})}>
                  {CERT_TYPES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">IPFS Document Hash</label>
                <input value={certForm.ipfsDocHash} onChange={e => setCertForm({...certForm, ipfsDocHash: e.target.value})} placeholder="QmXxx..." />
              </div>
              <div className="form-group">
                <label className="form-label">Validity (days)</label>
                <input type="number" value={certForm.validDays} onChange={e => setCertForm({...certForm, validDays: e.target.value})} min="1" max="3650" />
              </div>
            </div>
            <button className="btn btn-primary" type="submit" disabled={!isConnected || loading}>
              {loading ? <><span className="spinner" /> Signing + Deploying...</> : "🔐 Sign & Issue Certificate"}
            </button>
          </form>
        </div>

        {/* ── Verify Certificate ───────────────────────────────────────── */}
        <div className="card">
          <div className="card-title">Verify Certificate</div>
          <div className="form-group">
            <label className="form-label">Certificate ID</label>
            <input type="number" min="1" value={verifyCertId} onChange={e => setVerifyCertId(e.target.value)} placeholder="1" />
          </div>
          <button className="btn btn-primary" onClick={handleVerify} disabled={!isConnected}>Verify on Chain</button>
          {verifyResult && (
            <div style={{ marginTop: 16 }}>
              <div className={`alert ${verifyResult.valid ? "alert-success" : "alert-danger"}`}>
                {verifyResult.valid ? "✅ Certificate is VALID" : "❌ Certificate is INVALID"}
              </div>
              <div style={{ fontSize: 13, display: "flex", flexDirection: "column", gap: 4 }}>
                <div>Type: <strong>{verifyResult.certType}</strong></div>
                <div>Expired: <span className={verifyResult.expired ? "red" : "green"}>{verifyResult.expired ? "Yes" : "No"}</span></div>
                <div>Revoked: <span className={verifyResult.revoked ? "red" : "green"}>{verifyResult.revoked ? "Yes" : "No"}</span></div>
              </div>
            </div>
          )}
        </div>

        {/* ── Assign Role ──────────────────────────────────────────────── */}
        <div className="card">
          <div className="card-title">Role Management (RBAC)</div>
          <form onSubmit={handleAssignRole}>
            <div className="form-group">
              <label className="form-label">Ethereum Address</label>
              <input value={roleAddr} onChange={e => setRoleAddr(e.target.value)} placeholder="0x..." required />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select value={roleName} onChange={e => setRoleName(e.target.value)}>
                {ROLES.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <button className="btn btn-primary" type="submit" disabled={!isConnected || loading}>Assign Role</button>
          </form>
          <hr className="divider" />
          <div className="form-group" style={{ marginBottom: 8 }}>
            <label className="form-label">Check Roles for Address</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input value={checkAddr} onChange={e => setCheckAddr(e.target.value)} placeholder="0x..." />
              <button className="btn btn-sm" onClick={handleCheckRoles}>Check</button>
            </div>
          </div>
          {roleCheck && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
              {Object.entries(roleCheck).map(([k, v]) => (
                <span key={k} className={`badge ${v ? "badge-green" : "badge-gray"}`}>
                  {k.replace("is","")}: {v ? "✓" : "✗"}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* ── Audit Log ────────────────────────────────────────────────── */}
        <div className="card">
          <div className="card-title">Audit Log <span className="badge badge-gray">{auditLog.length} entries</span></div>
          {!auditLog.length ? (
            <div className="empty">No actions logged yet.</div>
          ) : (
            <div style={{ maxHeight: 280, overflowY: "auto" }}>
              {auditLog.map(entry => (
                <div key={entry.id} style={{ padding: "8px 0", borderBottom: "1px solid #f3f4f6", fontSize: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span className="badge badge-blue">{entry.action}</span>
                    <span className="text-muted">{new Date(entry.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <div className="hash" style={{ marginTop: 4 }}>{entry.actor?.slice(0,16)}...</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── How Cybersecurity is Linked ─────────────────────────────────── */}
      <div className="card">
        <div className="card-title">How Cybersecurity is Linked to Blockchain</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, fontSize: 13 }}>
          {[
            {
              title: "1. ECDSA Digital Signatures",
              content: `Every certificate issuance requires the issuer to sign a message with their private key (via MetaMask). The smart contract recovers the signer address using ecrecover and verifies it matches the caller. This prevents certificate forgery.`,
              code: `bytes32 hash = keccak256(abi.encodePacked(productId, certType, msg.sender));\naddress signer = ECDSA.recover(ethHash, _signature);\nrequire(signer == msg.sender, "Invalid signature");`
            },
            {
              title: "2. Role-Based Access Control (RBAC)",
              content: `Using OpenZeppelin's AccessControl, every function is protected by roles. Only PRODUCER_ROLE can add products. Only ADMIN_ROLE can assign roles. This prevents unauthorized access.`,
              code: `modifier onlyRole(bytes32 role) {\n  require(hasRole(role, msg.sender));\n  _;\n}\nfunction addProduct(...) onlyRole(PRODUCER_ROLE) {}`
            },
            {
              title: "3. Reentrancy Guard",
              content: `All state-changing functions use OpenZeppelin's ReentrancyGuard to prevent reentrancy attacks — one of the most common smart contract vulnerabilities (as seen in the DAO hack).`,
              code: `contract Traceability is ReentrancyGuard {\n  function addProduct(...) nonReentrant {\n    // safe from reentrancy\n  }\n}`
            },
            {
              title: "4. Rate Limiting",
              content: `The ChainAccessControl contract implements on-chain rate limiting: max 10 actions per minute per address. This prevents DoS attacks and spam transactions.`,
              code: `modifier rateLimit() {\n  actionCount[msg.sender]++;\n  if (actionCount[msg.sender] > MAX_ACTIONS)\n    revert("Rate limit exceeded");\n  _;\n}`
            },
            {
              title: "5. Input Sanitization (Frontend)",
              content: `All user inputs are sanitized before being sent to the blockchain. The sanitizeInput() hook removes XSS characters (<, >, ', "), strips JavaScript injections, and limits string length to 256 chars.`,
              code: `const sanitizeInput = (input) =>\n  String(input)\n    .replace(/[<>'"]/g, "")\n    .replace(/javascript:/gi, "")\n    .trim().slice(0, 256);`
            },
            {
              title: "6. Immutability & Data Integrity",
              content: `Every product update stores a keccak256 hash of the data in the HistoryEntry struct. This creates a tamper-proof audit trail — any modification would change the hash, making fraud detectable.`,
              code: `txHash: keccak256(abi.encodePacked(\n  _id, _status,\n  msg.sender,\n  block.timestamp\n))`
            },
          ].map(item => (
            <div key={item.title} style={{ background: "#f8f9fb", borderRadius: 10, padding: 14 }}>
              <div style={{ fontWeight: 600, marginBottom: 6, color: "#10b981" }}>{item.title}</div>
              <p style={{ marginBottom: 10, color: "#4b5563", lineHeight: 1.6 }}>{item.content}</p>
              <pre style={{ fontSize: 11, padding: "10px 12px" }}>{item.code}</pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
