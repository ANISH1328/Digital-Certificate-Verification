const express = require("express");
const Certificate = require("../models/Certificate");
const { protect, allowRoles } = require("../middleware/auth");
const { sendCertificatePdf } = require("../utils/pdf");

const router = express.Router();
router.use(protect, allowRoles("student"));

// Shows only the logged-in student's own certificates
router.get("/certificates", async (req, res) => {
  const certs = await Certificate.find({ student: req.user._id }).sort({ createdAt: -1 });
  res.json(certs);
});

// Downloads one of the student's own certificates as a PDF
router.get("/certificates/:certId/pdf", async (req, res) => {
  const cert = await Certificate.findOne({ certId: req.params.certId, student: req.user._id });
  if (!cert) return res.status(404).json({ message: "Certificate not found." });
  await sendCertificatePdf(req, res, cert);
});

module.exports = router;