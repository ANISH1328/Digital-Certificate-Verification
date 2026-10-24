const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Certificate = require("../models/Certificate");
const { protect, allowRoles } = require("../middleware/auth");
const { computeHash } = require("../utils/hash");
const { sendCertificatePdf } = require("../utils/pdf");

const router = express.Router();

// Every route in this file is for the admin only
router.use(protect, allowRoles("admin"));

// Saves one certificate. If the student is new, it also creates their login
// (their enrollment number is their first password).
async function issueCertificate(data, adminId) {
  const { name, department, title, course, grade, issueDate } = data;
  const enrollmentNo = data.enrollmentNo.trim().toUpperCase();

  let student = await User.findOne({ role: "student", enrollmentNo });
  if (!student) {
    student = await User.create({
      name,
      loginId: enrollmentNo,
      passwordHash: await bcrypt.hash(enrollmentNo, 10),
      role: "student",
      isApproved: true,
      enrollmentNo,
      department,
    });
  }

  // Next number = number of the most recent certificate + 1,
  // so deleting old ones can never create a duplicate ID
  const last = await Certificate.findOne().sort({ createdAt: -1 });
  const lastNumber = last ? parseInt(last.certId.split("-")[2], 10) : 0;
  const certId = `CERT-${issueDate.slice(0, 4)}-${String(lastNumber + 1).padStart(4, "0")}`;

  const fields = { certId, enrollmentNo, studentName: name, title, course, grade, issueDate };

  return Certificate.create({
    ...fields,
    student: student._id,
    hash: computeHash(fields), // the fingerprint
    issuedBy: adminId,
  });
}

// POST /api/admin/certificates  -> issue one certificate
router.post("/certificates", async (req, res) => {
  try {
    const clean = {};
    for (const key of ["enrollmentNo", "name", "department", "title", "course", "grade", "issueDate"]) {
      clean[key] = (req.body[key] || "").trim();
    }

    if (!clean.enrollmentNo || !clean.name || !clean.title || !clean.course || !clean.grade || !clean.issueDate) {
      return res.status(400).json({ message: "Fill in the heading, enrollment number, name, course, grade and date." });
    }
    if (clean.title.length > 60) {
      return res.status(400).json({ message: "Keep the heading under 60 characters." });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(clean.issueDate)) {
      return res.status(400).json({ message: "Use the date format YYYY-MM-DD." });
    }

    const cert = await issueCertificate(clean, req.user._id);
    res.status(201).json({ message: `Issued ${cert.certId}`, certificate: cert });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Something went wrong on the server." });
  }
});

// GET /api/admin/certificates  -> list all certificates
router.get("/certificates", async (req, res) => {
  const certs = await Certificate.find().sort({ createdAt: -1 });
  res.json(certs);
});

// GET /api/admin/certificates/CERT-2026-0001/pdf  -> the generated certificate
router.get("/certificates/:certId/pdf", async (req, res) => {
  const cert = await Certificate.findOne({ certId: req.params.certId });
  if (!cert) return res.status(404).json({ message: "Certificate not found." });
  await sendCertificatePdf(req, res, cert);
});

// PATCH /api/admin/certificates/CERT-2026-0001/toggle  -> revoke, or restore if already revoked
router.patch("/certificates/:certId/toggle", async (req, res) => {
  const cert = await Certificate.findOne({ certId: req.params.certId });
  if (!cert) return res.status(404).json({ message: "Certificate not found." });

  cert.status = cert.status === "revoked" ? "active" : "revoked";
  await cert.save();
  res.json({ message: `${cert.certId} is now ${cert.status}.`, status: cert.status });
});

// GET /api/admin/employers/pending  -> companies waiting for approval
router.get("/employers/pending", async (req, res) => {
  const pending = await User.find({ role: "employer", isApproved: false }).select("-passwordHash");
  res.json(pending);
});

// PATCH /api/admin/employers/:id/approve
router.patch("/employers/:id/approve", async (req, res) => {
  try {
    const employer = await User.findOneAndUpdate(
      { _id: req.params.id, role: "employer" },
      { isApproved: true },
      { new: true }
    );
    if (!employer) return res.status(404).json({ message: "Employer not found." });
    res.json({ message: `${employer.companyName} approved.` });
  } catch (err) {
    res.status(400).json({ message: "That employer ID is not valid." });
  }
});

module.exports = router;