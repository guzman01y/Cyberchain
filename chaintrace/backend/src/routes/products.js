const express  = require("express");
const router   = express.Router();
const { traceContract } = require("../utils/blockchain");
const { validate, productSchema, statusSchema } = require("../middleware/validate");

const STATUS_LABELS = ["Created","In Transit","Quality Check","Delivered","Certified","Recalled"];

// GET /api/products — list all products
router.get("/", async (req, res) => {
  try {
    const total    = Number(await traceContract.totalProducts());
    const products = [];
    for (let i = 1; i <= total; i++) {
      const p = await traceContract.getProduct(i);
      products.push(formatProduct(p));
    }
    res.json({ success: true, total, products });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/:id — get single product
router.get("/:id", async (req, res) => {
  try {
    const p       = await traceContract.getProduct(req.params.id);
    const history = await traceContract.getHistory(req.params.id);
    res.json({
      success: true,
      product: formatProduct(p),
      history: history.map(formatHistory)
    });
  } catch (err) {
    res.status(404).json({ error: "Product not found" });
  }
});

// POST /api/products — register product
router.post("/", validate(productSchema), async (req, res) => {
  try {
    const { name, category, origin, batchNumber, ipfsHash } = req.body;
    const tx = await traceContract.addProduct(name, category, origin, batchNumber, ipfsHash || "");
    const receipt = await tx.wait();
    res.status(201).json({ success: true, txHash: receipt.hash, blockNumber: receipt.blockNumber });
  } catch (err) {
    res.status(500).json({ error: err.reason || err.message });
  }
});

// PUT /api/products/status — update status
router.put("/status", validate(statusSchema), async (req, res) => {
  try {
    const { productId, status, note } = req.body;
    const tx = await traceContract.updateStatus(productId, status, note || "Updated");
    const receipt = await tx.wait();
    res.json({ success: true, txHash: receipt.hash });
  } catch (err) {
    res.status(500).json({ error: err.reason || err.message });
  }
});

// GET /api/products/:id/history
router.get("/:id/history", async (req, res) => {
  try {
    const history = await traceContract.getHistory(req.params.id);
    res.json({ success: true, history: history.map(formatHistory) });
  } catch (err) {
    res.status(404).json({ error: "Product not found" });
  }
});

function formatProduct(p) {
  return {
    id:          Number(p.id),
    name:        p.name,
    category:    p.category,
    origin:      p.origin,
    batchNumber: p.batchNumber,
    ipfsHash:    p.ipfsHash,
    owner:       p.owner,
    status:      Number(p.status),
    statusLabel: STATUS_LABELS[Number(p.status)],
    createdAt:   new Date(Number(p.createdAt) * 1000).toISOString(),
    updatedAt:   new Date(Number(p.updatedAt) * 1000).toISOString(),
  };
}

function formatHistory(h) {
  return {
    status:     Number(h.status),
    statusLabel: STATUS_LABELS[Number(h.status)],
    actor:      h.actor,
    note:       h.note,
    timestamp:  new Date(Number(h.timestamp) * 1000).toISOString(),
    txHash:     h.txHash,
  };
}

module.exports = router;
