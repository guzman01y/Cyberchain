import React, { useState } from "react";
import { useTraceability } from "../hooks/useTraceability";
import { useWeb3 } from "../context/Web3Context";

const STATUS_LABELS = ["Created","In Transit","Quality Check","Delivered","Certified","Recalled"];
const STATUS_BADGE  = ["badge-green","badge-blue","badge-amber","badge-purple","badge-blue","badge-red"];
const STATUS_DOTS   = ["","","pending","","","inactive"];

export default function Traceability() {
  const { isConnected } = useWeb3();
  const { getProduct, getHistory, updateStatus, loading } = useTraceability();

  const [traceId,  setTraceId]  = useState("");
  const [product,  setProduct]  = useState(null);
  const [history,  setHistory]  = useState([]);
  const [error,    setError]    = useState("");

  const [updateId,  setUpdateId]  = useState("");
  const [newStatus, setNewStatus] = useState("1");
  const [note,      setNote]      = useState("");

  const handleTrace = async () => {
    setError(""); setProduct(null); setHistory([]);
    if (!traceId) return;
    try {
      const p = await getProduct(Number(traceId));
      const h = await getHistory(Number(traceId));
      setProduct(p); setHistory(h);
    } catch {
      setError("Product not found. Check the ID.");
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!updateId) return;
    await updateStatus(Number(updateId), Number(newStatus), note || "Status updated");
    if (product && product.id === Number(updateId)) handleTrace();
    setNote("");
  };

  return (
    <div>
      <h1 className="section-title">Traceability</h1>

      <div className="card">
        <div className="card-title">Trace a Product</div>
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          <input
            value={traceId}
            onChange={e => setTraceId(e.target.value)}
            placeholder="Enter product ID (1, 2, 3...)"
            type="number" min="1" style={{ maxWidth: 280 }}
            onKeyDown={e => e.key === "Enter" && handleTrace()}
          />
          <button className="btn btn-primary" onClick={handleTrace} disabled={!isConnected || loading}>
            Trace on Blockchain
          </button>
        </div>
        {error && <div className="alert alert-danger">{error}</div>}

        {product && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 20 }}>
              {[
                { label: "Product", value: product.name },
                { label: "Category", value: product.category },
                { label: "Origin", value: product.origin || "—" },
                { label: "Status", value: <span className={`badge ${STATUS_BADGE[product.status]}`}>{STATUS_LABELS[product.status]}</span> },
              ].map(({ label, value }) => (
                <div key={label} className="stat-card">
                  <div className="stat-label">{label}</div>
                  <div style={{ fontSize: 15, fontWeight: 600, marginTop: 4 }}>{value}</div>
                </div>
              ))}
            </div>

            <div className="card-title">Supply Chain History ({history.length} entries)</div>
            <div className="timeline">
              {history.map((h, i) => (
                <div key={i} className="timeline-item">
                  <div className={`timeline-dot ${STATUS_DOTS[h.status] || ""}`} />
                  <div className="timeline-action">{STATUS_LABELS[h.status]}</div>
                  <div className="timeline-note">{h.note}</div>
                  <div className="timeline-time">{h.timestamp.toLocaleString()}</div>
                  <div className="timeline-detail">
                    Actor: {h.actor.slice(0,8)}...{h.actor.slice(-4)} · Hash: {h.txHash.slice(0,12)}...
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-title">Update Product Status</div>
        <form onSubmit={handleUpdate}>
          <div className="form-row-3">
            <div className="form-group">
              <label className="form-label">Product ID</label>
              <input type="number" min="1" value={updateId} onChange={e => setUpdateId(e.target.value)} placeholder="1" required />
            </div>
            <div className="form-group">
              <label className="form-label">New Status</label>
              <select value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                {STATUS_LABELS.slice(1).map((l,i) =>
                  <option key={l} value={i+1}>{l}</option>
                )}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Note</label>
              <input value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. Arrived at warehouse Casablanca" />
            </div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={!isConnected || loading}>
            {loading ? <><span className="spinner" /> Writing to Chain...</> : "Update on Blockchain"}
          </button>
        </form>
      </div>
    </div>
  );
}
