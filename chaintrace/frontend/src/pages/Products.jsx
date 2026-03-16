import React, { useState, useEffect, useCallback } from "react";
import { useTraceability } from "../hooks/useTraceability";
import { useCybersecurity } from "../hooks/useCybersecurity";
import { useWeb3 } from "../context/Web3Context";

const STATUS_LABELS = ["Created","In Transit","Quality Check","Delivered","Certified","Recalled"];
const STATUS_BADGE  = ["badge-green","badge-blue","badge-amber","badge-purple","badge-blue","badge-red"];
const CATEGORIES    = ["Electronics","Pharmaceuticals","Food & Beverage","Documents","Luxury Goods","Agriculture","Other"];

export default function Products() {
  const { isConnected } = useWeb3();
  const { addProduct, getProduct, getTotalProducts, loading } = useTraceability();
  const { sanitizeInput } = useCybersecurity();

  const [products, setProducts]   = useState([]);
  const [search,   setSearch]     = useState("");
  const [form, setForm] = useState({ name:"", category:"Electronics", origin:"", batchNumber:"", ipfsHash:"", description:"" });
  const [selected, setSelected]   = useState(null);

  const loadProducts = useCallback(async () => {
    if (!isConnected) return;
    const total = await getTotalProducts();
    const list  = [];
    for (let i = 1; i <= total; i++) {
      list.push(await getProduct(i));
    }
    setProducts(list);
  }, [isConnected, getTotalProducts, getProduct]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await addProduct(
      sanitizeInput(form.name),
      form.category,
      sanitizeInput(form.origin),
      sanitizeInput(form.batchNumber),
      form.ipfsHash
    );
    setForm({ name:"", category:"Electronics", origin:"", batchNumber:"", ipfsHash:"", description:"" });
    loadProducts();
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase()) ||
    String(p.id).includes(search)
  );

  return (
    <div>
      <h1 className="section-title">Products</h1>

      <div className="card-grid">
        <div className="card">
          <div className="card-title">Register New Product</div>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. Laptop Dell XPS" required />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Origin Location</label>
                <input value={form.origin} onChange={e => setForm({...form, origin: e.target.value})} placeholder="e.g. Casablanca, MA" />
              </div>
              <div className="form-group">
                <label className="form-label">Batch Number</label>
                <input value={form.batchNumber} onChange={e => setForm({...form, batchNumber: e.target.value})} placeholder="BATCH-2025-001" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">IPFS Document Hash (optional)</label>
              <input value={form.ipfsHash} onChange={e => setForm({...form, ipfsHash: e.target.value})} placeholder="Qm..." />
            </div>
            <div className="btn-group">
              <button className="btn btn-primary" type="submit" disabled={loading || !isConnected}>
                {loading ? <><span className="spinner" /> Deploying...</> : "Register on Blockchain"}
              </button>
              <button type="button" className="btn" onClick={() => setForm({ name:"", category:"Electronics", origin:"", batchNumber:"", ipfsHash:"", description:"" })}>Clear</button>
            </div>
          </form>
        </div>

        {selected && (
          <div className="card">
            <div className="card-title">
              Product #{selected.id} — {selected.name}
              <button className="btn btn-sm" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="form-row" style={{ marginBottom: 12 }}>
              <div><div className="form-label">Category</div>{selected.category}</div>
              <div><div className="form-label">Origin</div>{selected.origin || "—"}</div>
              <div><div className="form-label">Status</div>
                <span className={`badge ${STATUS_BADGE[selected.status]}`}>{STATUS_LABELS[selected.status]}</span>
              </div>
              <div><div className="form-label">Batch</div>{selected.batchNumber || "—"}</div>
            </div>
            <div className="form-label">Owner</div>
            <div className="hash">{selected.owner}</div>
            {selected.ipfsHash && <>
              <div className="form-label" style={{ marginTop: 8 }}>IPFS Hash</div>
              <div className="hash">{selected.ipfsHash}</div>
            </>}
            <div style={{ marginTop: 8 }}>
              <div className="form-label">Registered</div>
              <div className="text-sm text-muted">{selected.createdAt.toLocaleString()}</div>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-title">
          All Products
          <span className="badge badge-gray">{products.length} registered</span>
        </div>
        <input
          style={{ marginBottom: 12 }}
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, category, or ID..."
        />
        {!filtered.length ? (
          <div className="empty">{isConnected ? "No products found." : "Connect your wallet to view products."}</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Name</th><th>Category</th><th>Origin</th>
                  <th>Status</th><th>Owner</th><th>Date</th><th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id}>
                    <td className="mono">{p.id}</td>
                    <td style={{ fontWeight: 500 }}>{p.name}</td>
                    <td>{p.category}</td>
                    <td>{p.origin || "—"}</td>
                    <td><span className={`badge ${STATUS_BADGE[p.status]}`}>{STATUS_LABELS[p.status]}</span></td>
                    <td className="hash">{p.owner.slice(0,8)}...{p.owner.slice(-4)}</td>
                    <td className="text-muted text-sm">{p.createdAt.toLocaleDateString()}</td>
                    <td><button className="btn btn-xs" onClick={() => setSelected(p)}>View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
