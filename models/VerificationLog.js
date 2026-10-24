const mongoose = require("mongoose");

const logSchema = new mongoose.Schema({
  certId: { type: String, required: true }, // text, so "not found" lookups can be logged too
  employer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  result: { type: String, enum: ["valid", "revoked", "tampered", "not_found"], required: true },
  verifiedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("VerificationLog", logSchema);