const path = require("path");
const fs = require("fs");
const bwipjs = require("bwip-js");
const sharp = require("sharp");

const CERT_DIR = path.join(__dirname, "..", "storage", "certificates");

async function generateCertificateImage({
  studentName,
  courseName,
  institution,
  issueDate,
  grade,
  certificateId,
  employeeName,
  certHash
}) {
  const escapeHtml = (value) => String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");

  const barcodePng = await bwipjs.toBuffer({
    bcid: "qrcode",
    text: certHash,
    scale: 6,
    includetext: false,
    backgroundcolor: "FFFFFF"
  });

  const baseWidth = 1000;
  const baseHeight = 700;
  const width = 1920;
  const height = 1080;
  const scaleX = width / baseWidth;
  const scaleY = height / baseHeight;
  const scale = Math.min(scaleX, scaleY);
  const safeStudent = escapeHtml(studentName);
  const safeCourse = escapeHtml(courseName);
  const safeInstitution = escapeHtml(institution);
  const safeIssueDate = escapeHtml(issueDate);
  const safeGrade = escapeHtml(grade);
  const safeCertId = escapeHtml(certificateId);
  const safeHash = escapeHtml(certHash);
  const safeEmployee = escapeHtml(employeeName || "");

  const svg = `
  <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="${width}" height="${height}" fill="#ffffff" stroke="#1a237e" stroke-width="${Math.round(12 * scale)}" />
    <rect x="${Math.round(30 * scale)}" y="${Math.round(30 * scale)}" width="${Math.round(width - 60 * scale)}" height="${Math.round(height - 60 * scale)}" fill="none" stroke="#d4af37" stroke-width="${Math.round(3 * scale)}" />

    <text x="${width / 2}" y="${Math.round(85 * scale)}" text-anchor="middle" font-family="Times New Roman, serif" font-size="${Math.round(42 * scale)}" font-weight="700" fill="#1a237e">CERTIFICATE OF ACHIEVEMENT</text>
    <text x="${width / 2}" y="${Math.round(150 * scale)}" text-anchor="middle" font-family="Times New Roman, serif" font-size="${Math.round(20 * scale)}" fill="#1a237e">This certificate is proudly presented to</text>

    <text x="${width / 2}" y="${Math.round(220 * scale)}" text-anchor="middle" font-family="Times New Roman, serif" font-size="${Math.round(36 * scale)}" font-weight="700" fill="#000">${safeStudent}</text>
    <line x1="${Math.round(width * 0.2)}" y1="${Math.round(235 * scale)}" x2="${Math.round(width * 0.8)}" y2="${Math.round(235 * scale)}" stroke="#000" stroke-width="${Math.round(2 * scale)}" />

    <text x="${width / 2}" y="${Math.round(280 * scale)}" text-anchor="middle" font-family="Times New Roman, serif" font-size="${Math.round(20 * scale)}" fill="#000">for successfully completing the course</text>
    <text x="${width / 2}" y="${Math.round(320 * scale)}" text-anchor="middle" font-family="Times New Roman, serif" font-size="${Math.round(20 * scale)}" font-weight="700" fill="#000">${safeCourse}</text>

    <text x="${width / 2}" y="${Math.round(370 * scale)}" text-anchor="middle" font-family="Times New Roman, serif" font-size="${Math.round(18 * scale)}" fill="#000">Issued by: ${safeInstitution}</text>
    <text x="${width / 2}" y="${Math.round(400 * scale)}" text-anchor="middle" font-family="Times New Roman, serif" font-size="${Math.round(18 * scale)}" fill="#000">Date of Issue: ${safeIssueDate}</text>
    <text x="${width / 2}" y="${Math.round(430 * scale)}" text-anchor="middle" font-family="Times New Roman, serif" font-size="${Math.round(18 * scale)}" fill="#000">Grade: ${safeGrade}</text>

    <text x="${width / 2}" y="${Math.round(475 * scale)}" text-anchor="middle" font-family="Times New Roman, serif" font-size="${Math.round(14 * scale)}" fill="#444">Certificate ID: ${safeCertId}</text>
    <text x="${width / 2}" y="${Math.round(495 * scale)}" text-anchor="middle" font-family="Times New Roman, serif" font-size="${Math.round(14 * scale)}" fill="#444">Blockchain Hash: ${safeHash}</text>

    <line x1="${Math.round(120 * scale)}" y1="${Math.round(590 * scale)}" x2="${Math.round(340 * scale)}" y2="${Math.round(590 * scale)}" stroke="#000" stroke-width="${Math.round(2 * scale)}" />
    <text x="${Math.round(230 * scale)}" y="${Math.round(620 * scale)}" text-anchor="middle" font-family="Times New Roman, serif" font-size="${Math.round(16 * scale)}" fill="#000">${safeEmployee}</text>
    <text x="${Math.round(230 * scale)}" y="${Math.round(642 * scale)}" text-anchor="middle" font-family="Times New Roman, serif" font-size="${Math.round(14 * scale)}" fill="#000">Authorized Signature</text>
  </svg>
  `;

  if (!fs.existsSync(CERT_DIR)) {
    fs.mkdirSync(CERT_DIR, { recursive: true });
  }

  const filename = `${certHash}.png`;
  const outputPath = path.join(CERT_DIR, filename);

  const qrSize = Math.round(120 * scale);
  const qrX = Math.round(width - 180 * scale);
  const qrY = Math.round(height - 200 * scale);
  const qrImage = await sharp(barcodePng).resize(qrSize, qrSize).png().toBuffer();

  await sharp(Buffer.from(svg))
    .composite([
      { input: qrImage, left: qrX, top: qrY }
    ])
    .png()
    .toFile(outputPath);

  return outputPath;
}

module.exports = {
  generateCertificateImage
};
