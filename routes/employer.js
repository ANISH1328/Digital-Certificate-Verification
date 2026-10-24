const express = require("express");
const Certificate = require("../models/Certificate");
const VerificationLog = require("../models/VerificationLog");
const { protect, allowRoles } = require("../middleware/auth");
const { computeHash } = require("../utils/hash");

const router = express.Router();
router.use(protect, allowRoles("employer"));

router.get("/verify/:certId", async (req, res) => {
  const certId = req.params.certId.trim().toUpperCase();
  const cert = await Certificate.findOne({ certId });

  let result = "not_found";
  if (cert) {
    // Recompute the fingerprint from the data stored right now
    const expected = computeHash(cert);
    if (expected !== cert.hash) result = "tampered";
    else if (cert.status === "revoked") result = "revoked";
    else result = "valid";
  }

  await VerificationLog.create({ certId, employer: req.user._id, result });

  res.json({
    result,
    certificate: cert
      ? { title: cert.title, studentName: cert.studentName, course: cert.course, grade: cert.grade, issueDate: cert.issueDate }
      : null,
  });
});

module.exports = router;