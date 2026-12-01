const express = require("express");
const Certificate = require("../models/Certificate");
const computeHash = require("../utils/hash");

const router = express.Router();

router.get("/verify/:certId", async (req, res) => {
  const certId = String(req.params.certId || "").trim().toUpperCase();

  try {
    const cert = await Certificate.findOne({ certId });

    if (!cert) {
      return res.json({ status: "not_found", message: "Certificate not found." });
    }

    if (cert.status === "revoked") {
      return res.json({
        status: "revoked",
        message: "This certificate has been revoked.",
        certificate: {
          certId: cert.certId,
          title: cert.title,
          studentName: cert.studentName,
          course: cert.course,
          grade: cert.grade,
          issueDate: cert.issueDate,
        },
      });
    }

    const expectedHash = typeof computeHash === "function"
      ? computeHash(cert)
      : computeHash.computeHash(cert);

    if (expectedHash !== cert.hash) {
      return res.json({
        status: "tampered",
        message: "Certificate data has been altered.",
      });
    }

    return res.json({
      status: "valid",
      message: "This certificate was issued by the college and its data is unchanged.",
      certificate: {
        certId: cert.certId,
        title: cert.title,
        studentName: cert.studentName,
        course: cert.course,
        grade: cert.grade,
        issueDate: cert.issueDate,
      },
    });
  } catch (err) {
    return res.status(500).json({ status: "error", message: err.message });
  }
});

module.exports = router;