const PDFDocument = require("pdfkit");
const QRCode = require("qrcode");

// Comes from the COLLEGE_NAME line in your .env file
const COLLEGE_NAME = process.env.COLLEGE_NAME || "Your College Name";

async function sendCertificatePdf(req, res, cert) {
  // The QR code opens this page, which verifies the certificate
  const verifyUrl = `${req.protocol}://${req.get("host")}/verify.html?certId=${cert.certId}`;
  const qr = await QRCode.toBuffer(verifyUrl, { width: 200, margin: 1 });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${cert.certId}.pdf"`);

  const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 50 });
  doc.pipe(res);
  const w = doc.page.width;
  const h = doc.page.height;
  const ink = "#1b2a2f";

  // Double border
  doc.rect(25, 25, w - 50, h - 50).lineWidth(3).stroke("#0e5a57");
  doc.rect(33, 33, w - 66, h - 66).lineWidth(0.8).stroke("#0e5a57");

  doc.fillColor("#5b6b70").font("Times-Roman").fontSize(16)
    .text(COLLEGE_NAME, 50, 65, { align: "center", width: w - 100 });

  // The heading the admin typed; long headings get a smaller font so they fit
  const titleSize = cert.title.length > 36 ? 24 : 32;
  doc.fillColor(ink).font("Times-Bold").fontSize(titleSize)
    .text(cert.title, 50, 100, { align: "center", width: w - 100 });

  doc.font("Times-Roman").fontSize(16)
    .text("This is to certify that", 50, 165, { align: "center", width: w - 100 });
  doc.font("Times-BoldItalic").fontSize(30)
    .text(cert.studentName, 50, 195, { align: "center", width: w - 100 });
  doc.font("Times-Roman").fontSize(15)
    .text(`Enrollment No. ${cert.enrollmentNo}`, 50, 240, { align: "center", width: w - 100 });
  doc.text("has successfully completed", 50, 272, { align: "center", width: w - 100 });
  doc.font("Times-Bold").fontSize(22)
    .text(cert.course, 50, 300, { align: "center", width: w - 100 });
  doc.font("Times-Roman").fontSize(15)
    .text(`Grade ${cert.grade}   |   Issued on ${cert.issueDate}`, 50, 350, { align: "center", width: w - 100 });

  doc.image(qr, w - 190, h - 190, { width: 110 });
  doc.fontSize(10).fillColor("#5b6b70")
    .text(`Certificate ID: ${cert.certId}`, 70, h - 110, { align: "left", width: 400 });
  doc.text("Scan the QR code to verify this certificate.", 70, h - 95, { align: "left", width: 400 });

  doc.end();
}

module.exports = { sendCertificatePdf };