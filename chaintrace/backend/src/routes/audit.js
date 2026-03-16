const express = require("express");
const router  = express.Router();
const { traceContract } = require("../utils/blockchain");

// GET /api/audit/events — fetch all blockchain events
router.get("/events", async (req, res) => {
  try {
    const STATUS_LABELS = ["Created","In Transit","Quality Check","Delivered","Certified","Recalled"];
    const regFilter  = traceContract.filters.ProductRegistered();
    const statFilter = traceContract.filters.StatusUpdated();
    const [regEvents, statEvents] = await Promise.all([
      traceContract.queryFilter(regFilter,  -10000),
      traceContract.queryFilter(statFilter, -10000),
    ]);

    const events = [
      ...regEvents.map(e => ({
        type:    "ProductRegistered",
        id:      Number(e.args.id),
        name:    e.args.name,
        actor:   e.args.owner,
        block:   e.blockNumber,
        txHash:  e.transactionHash,
      })),
      ...statEvents.map(e => ({
        type:       "StatusUpdated",
        id:         Number(e.args.id),
        statusLabel: STATUS_LABELS[Number(e.args.newStatus)],
        actor:      e.args.actor,
        block:      e.blockNumber,
        txHash:     e.transactionHash,
      })),
    ].sort((a, b) => b.block - a.block);

    res.json({ success: true, total: events.length, events });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/audit/stats — summary statistics
router.get("/stats", async (req, res) => {
  try {
    const total = Number(await traceContract.totalProducts());
    res.json({ success: true, stats: { totalProducts: total } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
