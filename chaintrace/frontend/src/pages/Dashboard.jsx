import React, { useEffect, useState, useCallback } from "react";
import { useWeb3 } from "../context/Web3Context";
import { useTraceability } from "../hooks/useTraceability";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

const STATUS_LABELS = ["Created","In Transit","Quality Check","Delivered","Certified","Recalled"];
const STATUS_COLORS = ["#10b981","#3b82f6","#f59e0b","#6366f1","#8b5cf6","#ef4444"];

export default function Dashboard() {
  const { isConnected, account } = useWeb3();
  const { getTotalProducts, getProduct, getOwnerProducts } = useTraceability();
  const [stats, setStats] = useState({ total: 0, mine: 0, statusDist: [] });
  const [activityData] = useState([
    { day: "Mon", products: 2, txs: 5 },
    { day: "Tue", products: 4, txs: 9 },
    { day: "Wed", products: 1, txs: 3 },
    { day: "Thu", products: 6, txs: 14 },
    { day: "Fri", products: 3, txs: 7 },
    { day: "Sat", products: 5, txs: 11 },
    { day: "Sun", products: 2, txs: 4 },
  ]);

  const loadStats = useCallback(async () => {
    if (!isConnected) return;
    try {
      const total = await getTotalProducts();
      const myIds = await getOwnerProducts(account);
      const dist  = Array(6).fill(0);
      for (let i = 1; i <= total; i++) {
        const p = await getProduct(i);
        dist[p.status]++;
      }
      setStats({ total, mine: myIds.length, statusDist: dist });
    } catch (_) {}
  }, [isConnected, getTotalProducts, getOwnerProducts, getProduct, account]);

  useEffect(() => { loadStats(); }, [loadStats]);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h1 className="section-title" style={{ margin: 0 }}>Dashboard</h1>
        <button className="btn btn-primary btn-sm" onClick={loadStats}>Refresh</button>
      </div>

      {!isConnected && (
        <div className="alert alert-warning">
          Connect your MetaMask wallet to interact with the blockchain.
        </div>
      )}

      <div className="card-grid-4" style={{ marginBottom: 16 }}>
        <div className="stat-card">
          <div className="stat-label">Total Products</div>
          <div className="stat-value green">{stats.total}</div>
          <div className="stat-sub">on-chain</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">My Products</div>
          <div className="stat-value blue">{stats.mine}</div>
          <div className="stat-sub">owned by me</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Smart Contracts</div>
          <div className="stat-value">3</div>
          <div className="stat-sub">deployed</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Security</div>
          <div className="stat-value green">✓</div>
          <div className="stat-sub">ECDSA + RBAC</div>
        </div>
      </div>

      <div className="card-grid">
        <div className="card">
          <div className="card-title">Weekly Activity</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={activityData}>
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="products" stroke="#10b981" strokeWidth={2} dot={false} name="Products" />
              <Line type="monotone" dataKey="txs"      stroke="#3b82f6" strokeWidth={2} dot={false} name="Transactions" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-title">Status Distribution</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={STATUS_LABELS.map((l, i) => ({ name: l, count: stats.statusDist[i] || 0 }))}>
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#10b981" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Architecture Overview</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {[
            { title: "Traceability.sol", desc: "Product lifecycle, status updates, ownership transfer, full history", color: "#10b981" },
            { title: "Certification.sol", desc: "ECDSA-signed certificates, expiry management, revocation", color: "#3b82f6" },
            { title: "ChainAccessControl.sol", desc: "RBAC roles: Admin, Producer, Transporter, Auditor, Regulator + rate limiting", color: "#8b5cf6" },
          ].map(c => (
            <div key={c.title} style={{ padding: 14, borderRadius: 10, border: `1.5px solid ${c.color}20`, background: `${c.color}08` }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: c.color, marginBottom: 6 }}>{c.title}</div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>{c.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
