const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema(
  {
    certHash: { type: String, required: true, unique: true, index: true },
    certificateId: { type: String, required: true },
    studentName: { type: String, required: true },
    courseName: { type: String, required: true },
    institution: { type: String, required: true },
    issueDate: { type: String, required: true },
    grade: { type: String, required: true },
    courseStartDate: { type: String, default: "" },
    courseEndDate: { type: String, default: "" },
    employeeName: { type: String, default: "" },
    headName: { type: String, default: "" },
    issuedAt: { type: Date, required: true },
    txHash: { type: String, required: true },
    imagePath: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    revokedAt: { type: Date, default: null },
    revokedReason: { type: String, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Certificate", certificateSchema);
