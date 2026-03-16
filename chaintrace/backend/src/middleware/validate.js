const Joi = require("joi");

// ── Schemas ──────────────────────────────────────────────────────────────────

const productSchema = Joi.object({
  name:        Joi.string().min(1).max(100).required(),
  category:    Joi.string().max(50).required(),
  origin:      Joi.string().max(100).allow(""),
  batchNumber: Joi.string().max(50).allow(""),
  ipfsHash:    Joi.string().max(100).allow(""),
});

const statusSchema = Joi.object({
  productId: Joi.number().integer().min(1).required(),
  status:    Joi.number().integer().min(0).max(5).required(),
  note:      Joi.string().max(200).allow(""),
});

const certSchema = Joi.object({
  productId:   Joi.number().integer().min(1).required(),
  certType:    Joi.string().max(50).required(),
  ipfsDocHash: Joi.string().max(100).allow(""),
  validDays:   Joi.number().integer().min(1).max(3650).default(365),
  signature:   Joi.string().required(),
});

// ── Sanitizer ────────────────────────────────────────────────────────────────
function sanitize(obj) {
  const clean = {};
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === "string") {
      clean[k] = v
        .replace(/[<>'"]/g, "")
        .replace(/javascript:/gi, "")
        .replace(/on\w+=/gi, "")
        .trim();
    } else {
      clean[k] = v;
    }
  }
  return clean;
}

// ── Middleware factories ──────────────────────────────────────────────────────
const validate = (schema) => (req, res, next) => {
  req.body = sanitize(req.body);
  const { error, value } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({
      error:   "Validation failed",
      details: error.details.map(d => d.message)
    });
  }
  req.body = value;
  next();
};

module.exports = { validate, productSchema, statusSchema, certSchema };
