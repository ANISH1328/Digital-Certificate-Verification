const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema(
  {
    certId: { type: String, required: true, unique: true }, // e.g. CERT-2026-0001
    title: { type: String, required: true }, // the heading, e.g. "Blood Donation Certificate"

    // Link to the student's record in the users collection
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    studentName: { type: String, required: true },
    enrollmentNo: { type: String, required: true },

    course: { type: String, required: true },
    grade: { type: String, required: true },
    issueDate: { type: String, required: true }, // kept as text "YYYY-MM-DD" so the hash never changes

    hash: { type: String, required: true }, // the fingerprint
    status: { type: String, enum: ["active", "revoked"], default: "active" },

    issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Certificate", certificateSchema);