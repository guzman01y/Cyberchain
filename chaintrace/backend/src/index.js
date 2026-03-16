require("dotenv").config();
const express    = require("express");
const cors       = require("cors");
const helmet     = require("helmet");
const morgan     = require("morgan");
const rateLimit  = require("express-rate-limit");

const productRoutes = require("./routes/products");
const certRoutes    = require("./routes/certificates");
const auditRoutes   = require("./routes/audit");

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Cybersecurity Middleware ─────────────────────────────────────────────────
app.use(helmet());   // Sets secure HTTP headers
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json({ limit: "50kb" }));  // Limit body size (DoS prevention)
app.use(morgan("dev"));

// Global rate limiter — max 100 requests per 15 min per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      100,
  message:  { error: "Too many requests, please try again later." }
});
app.set('trust proxy', 1);
app.use(limiter);

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/products",     productRoutes);
app.use("/api/certificates", certRoutes);
app.use("/api/audit",        auditRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString(), network: process.env.RPC_URL });
});

// ── Error handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`\n🚀 ChainTrace Backend running on http://localhost:${PORT}`);
  console.log(`📡 Connecting to blockchain: ${process.env.RPC_URL}\n`);
});
