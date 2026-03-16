const express = require("express");
const router  = express.Router();
const { certContract } = require("../utils/blockchain");
const { validate, certSchema } = require("../middleware/validate");

// POST /api/certificates — issue certificate
router.post("/", validate(certSchema), async (req, res) => {
  try {
    const { productId, certType, ipfsDocHash, validDays, signature } = req.body;
    const tx = await certContract.issueCertificate(
      productId, certType, ipfsDocHash || "", validDays, signature
    );
    const receipt = await tx.wait();
    res.status(201).json({ success: true, txHash: receipt.hash });
  } catch (err) {
    res.status(500).json({ error: err.reason || err.message });
  }
});

// GET /api/certificates/:id/verify — verify certificate
router.get("/:id/verify", async (req, res) => {
  try {
    const [valid, expired, revoked, certType] =
      await certContract.verifyCertificate(req.params.id);
    res.json({ success: true, certId: Number(req.params.id), valid, expired, revoked, certType });
  } catch (err) {
    res.status(404).json({ error: "Certificate not found" });
  }
});

// DELETE /api/certificates/:id — revoke certificate (admin only)
router.delete("/:id", async (req, res) => {
  try {
    const reason = req.body.reason || "Revoked by admin";
    const tx = await certContract.revokeCertificate(req.params.id, reason);
    const receipt = await tx.wait();
    res.json({ success: true, txHash: receipt.hash });
  } catch (err) {
    res.status(500).json({ error: err.reason || err.message });
  }
});

module.exports = router;
