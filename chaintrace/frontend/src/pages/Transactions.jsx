import React, { useState, useEffect, useCallback } from "react";
import { useWeb3 } from "../context/Web3Context";

export default function Transactions() {
  const { traceContract, certContract, isConnected } = useWeb3();
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  const loadEvents = useCallback(async () => {
    if (!isConnected || !traceContract) return;
    setLoading(true);
    try {
      const regFilter  = traceContract.filters.ProductRegistered();
      const statFilter = traceContract.filters.StatusUpdated();
      const [regEvents, statEvents] = await Promise.all([
        traceContract.queryFilter(regFilter,  -1000),
        traceContract.queryFilter(statFilter, -1000),
      ]);

      const STATUS_LABELS = ["Created","In Transit","Quality Check","Delivered","Certified","Recalled"];

      const all = [
        ...regEvents.map(e => ({
          type:    "ProductRegistered",
          id:      Number(e.args.id),
          name:    e.args.name,
          actor:   e.args.owner,
          block:   e.blockNumber,
          txHash:  e.transactionHash,
          time:    null,
        })),
        ...statEvents.map(e => ({
          type:   "StatusUpdated",
          id:     Number(e.args.id),
          name:   `Status → ${STATUS_LABELS[Number(e.args.newStatus)] || "?"}`,
          actor:  e.args.actor,
          block:  e.blockNumber,
          txHash: e.transactionHash,
          time:   null,
        })),
      ].sort((a, b) => b.block - a.block);

      setEvents(all);
    } catch (err) {
      console.error("Error loading events:", err);
    } finally {
      setLoading(false);
    }
  }, [isConnected, traceContract]);

  useEffect(() => { loadEvents(); }, [loadEvents]);

  // Live listener
  useEffect(() => {
    if (!traceContract) return;
    const onReg  = (id, name, owner, event) => {
      setEvents(prev => [{
        type: "ProductRegistered", id: Number(id), name,
        actor: owner, block: event.blockNumber, txHash: event.transactionHash
      }, ...prev]);
    };
    const onStat = (id, status, actor, event) => {
      const STATUS_LABELS = ["Created","In Transit","Quality Check","Delivered","Certified","Recalled"];
      setEvents(prev => [{
        type: "StatusUpdated", id: Number(id),
        name: `Status → ${STATUS_LABELS[Number(status)] || "?"}`,
        actor, block: event.blockNumber, txHash: event.transactionHash
      }, ...prev]);
    };
    traceContract.on("ProductRegistered", onReg);
    traceContract.on("StatusUpdated",     onStat);
    return () => {
      traceContract.off("ProductRegistered", onReg);
      traceContract.off("StatusUpdated",     onStat);
    };
  }, [traceContract]);

  const filtered = filter === "all"
    ? events
    : events.filter(e => e.type === filter);

  return (
    <div>
      <h1 className="section-title">Transactions</h1>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, alignItems: "center" }}>
        {["all","ProductRegistered","StatusUpdated"].map(f => (
          <button
            key={f}
            className={`btn btn-sm ${filter === f ? "btn-primary" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "All Events" : f}
          </button>
        ))}
        <button className="btn btn-sm" onClick={loadEvents} disabled={loading} style={{ marginLeft: "auto" }}>
          {loading ? <><span className="spinner" /> Loading...</> : "Refresh"}
        </button>
      </div>

      <div className="card">
        <div className="card-title">
          Blockchain Events
          <span className="badge badge-gray">{filtered.length} events</span>
        </div>

        {!isConnected ? (
          <div className="empty">Connect your wallet to view transactions.</div>
        ) : !filtered.length ? (
          <div className="empty">No events found. Add products to generate transactions.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Product ID</th>
                  <th>Details</th>
                  <th>Actor</th>
                  <th>Block</th>
                  <th>Tx Hash</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e, i) => (
                  <tr key={i}>
                    <td>
                      <span className={`badge ${e.type === "ProductRegistered" ? "badge-green" : "badge-blue"}`}>
                        {e.type === "ProductRegistered" ? "Registered" : "Updated"}
                      </span>
                    </td>
                    <td className="mono">#{e.id}</td>
                    <td style={{ fontWeight: 500, maxWidth: 200 }}>{e.name}</td>
                    <td className="hash">{e.actor?.slice(0,8)}...{e.actor?.slice(-4)}</td>
                    <td className="mono">#{e.block}</td>
                    <td className="hash">{e.txHash?.slice(0,12)}...</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-title">About Blockchain Transactions</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, fontSize: 13 }}>
          {[
            { title: "Immutability", desc: "Once a transaction is mined, it cannot be altered or deleted — providing a permanent audit trail." },
            { title: "Transparency",  desc: "All transactions are publicly verifiable on the blockchain. Anyone can audit the supply chain." },
            { title: "Gas Fees",      desc: "Each transaction costs gas (ETH). On localhost (Hardhat), gas is free. On mainnet it costs real ETH." },
          ].map(item => (
            <div key={item.title} style={{ background: "#f8f9fb", borderRadius: 8, padding: 12 }}>
              <div style={{ fontWeight: 600, color: "#10b981", marginBottom: 4 }}>{item.title}</div>
              <div className="text-muted">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
