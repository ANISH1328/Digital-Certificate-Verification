const crypto = require("crypto");

// Works with a certificate object or a database record that has these fields
function computeHash(cert) {
  const text = [
    cert.certId,
    cert.enrollmentNo,
    cert.studentName,
    cert.title,
    cert.course,
    cert.grade,
    cert.issueDate,
  ].join("|");

  return crypto.createHmac("sha256", process.env.HASH_KEY).update(text).digest("hex");
}

module.exports = { computeHash };