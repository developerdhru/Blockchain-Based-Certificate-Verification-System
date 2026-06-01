const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const crypto = require("crypto");
const dotenv = require("dotenv");
const path = require("path");
const fs = require("fs");
const multer = require("multer");

const { connectDatabase } = require("./db");
const Certificate = require("./models/Certificate");
const AuthUser = require("./models/AuthUser");
const { getRegistryContract } = require("./eth");
const { generateCertificateImage } = require("./certificateImage");
const { decodeBarcodeFromImage } = require("./barcodeDecode");
const { generateSalt, hashPassword, issueToken, authRequired, roleRequired } = require("./auth");

dotenv.config();

const registryAbi = require("../../artifacts/contracts/CertificateRegistry.sol/CertificateRegistry.json").abi;
const app = express();
const upload = multer({ dest: path.join(__dirname, "..", "storage", "uploads") });

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

const BASE_URL = process.env.BASE_URL || "http://localhost:4000";
const CERT_DIR = path.join(__dirname, "..", "storage", "certificates");

function hashCertificate({
  studentName,
  courseName,
  certificateId,
  institution,
  issueDate,
  grade,
  employeeName
}) {
  const payload = `${studentName}|${courseName}|${institution}|${certificateId}|${issueDate}|${grade}|${employeeName}`;
  return "0x" + crypto.createHash("sha256").update(payload).digest("hex");
}

function ensureCertDir() {
  if (!fs.existsSync(CERT_DIR)) {
    fs.mkdirSync(CERT_DIR, { recursive: true });
  }
}

async function verifyByHash(hash) {
  const registry = await getRegistryContract(registryAbi);
  const result = await registry.verifyCertificate(hash);
  const [exists, name, course, school, issuedAt] = result;
  const cert = await Certificate.findOne({ certHash: hash }).lean();
  const isActive = cert ? cert.isActive !== false : true;
  const verified = exists && isActive;
  const status = exists ? (isActive ? "valid" : "revoked") : "not_found";

  return {
    certHash: hash,
    existsOnChain: exists,
    isActive,
    verified,
    status,
    studentName: cert?.studentName || name,
    courseName: cert?.courseName || course,
    institution: cert?.institution || school,
    issueDate: cert?.issueDate || "",
    grade: cert?.grade || "",
    employeeName: cert?.employeeName || "",
    issuedAt: cert?.issuedAt ? cert.issuedAt.toISOString() : issuedAt.toString(),
    imageUrl: cert ? `${BASE_URL}/certificates/${hash}/image` : null,
    revokedAt: cert?.revokedAt ? cert.revokedAt.toISOString() : null,
    revokedReason: cert?.revokedReason || ""
  };
}

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "Certificate Verification API"
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Missing username or password" });
    }

    const user = await AuthUser.findOne({ username }).lean();
    if (!user || !user.isActive) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const passwordHash = hashPassword(password, user.passwordSalt);
    if (passwordHash !== user.passwordHash) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = issueToken({ id: String(user._id), username: user.username, role: user.role });
    return res.json({ token, user: { username: user.username, role: user.role } });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.post("/issue", authRequired, roleRequired(["admin", "employee"]), async (req, res) => {
  try {
    const {
      studentName,
      courseName,
      certificateId,
      institution,
      issueDate,
      grade,
      employeeName
    } = req.body;
    if (!studentName || !courseName || !certificateId || !institution || !issueDate || !grade || !employeeName) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const certHash = hashCertificate({
      studentName,
      courseName,
      certificateId,
      institution,
      issueDate,
      grade,
      employeeName
    });
    const existing = await Certificate.findOne({ certHash }).lean();
    if (existing) {
      return res.status(409).json({ error: "Certificate already exists" });
    }

    const registry = await getRegistryContract(registryAbi);
    const chainResult = await registry.verifyCertificate(certHash);
    const existsOnChain = Array.isArray(chainResult)
      ? chainResult[0] === true
      : chainResult?.exists === true;
    if (existsOnChain) {
      return res.status(409).json({ error: "Certificate already exists on blockchain", certHash });
    }

    const tx = await registry.issueCertificate(certHash, studentName, courseName, institution);
    const receipt = await tx.wait();
    const txHash = receipt?.transactionHash || receipt?.hash || tx?.hash;
    if (!txHash) {
      return res.status(500).json({ error: "Unable to resolve transaction hash from blockchain response" });
    }
    const issuedAt = new Date();

    ensureCertDir();
    const imagePath = await generateCertificateImage({
      studentName,
      courseName,
      institution,
      issueDate,
      grade,
      certificateId,
      employeeName,
      certHash
    });

    await Certificate.create({
      certHash,
      certificateId,
      studentName,
      courseName,
      institution,
      issueDate,
      grade,
      employeeName,
      issuedAt,
      txHash,
      imagePath,
      isActive: true
    });

    return res.json({
      certHash,
      txHash,
      imageUrl: `${BASE_URL}/certificates/${certHash}/image`
    });
  } catch (error) {
    if (/No contract deployed at CONTRACT_ADDRESS/i.test(error?.message || "")) {
      return res.status(503).json({
        error: "Blockchain contract is not deployed on current local chain. Run compile+deploy and restart backend."
      });
    }
    if (error?.reason === "Certificate already exists" || /Certificate already exists/i.test(error?.message || "")) {
      return res.status(409).json({ error: "Certificate already exists on blockchain" });
    }
    return res.status(500).json({ error: error.message });
  }
});

app.get("/verify", async (req, res) => {
  try {
    const {
      studentName,
      courseName,
      certificateId,
      institution,
      issueDate,
      grade,
      employeeName,
      certHash
    } = req.query;
    let hash = certHash;
    if (!hash) {
      if (!studentName || !courseName || !certificateId || !institution || !issueDate || !grade || !employeeName) {
        return res.status(400).json({ error: "Missing fields" });
      }
      hash = hashCertificate({
        studentName,
        courseName,
        certificateId,
        institution,
        issueDate,
        grade,
        employeeName
      });
    }

    const result = await verifyByHash(hash);
    return res.json(result);
  } catch (error) {
    if (/No contract deployed at CONTRACT_ADDRESS/i.test(error?.message || "")) {
      return res.status(503).json({
        error: "Blockchain contract is not deployed on current local chain. Run compile+deploy and restart backend."
      });
    }
    return res.status(500).json({ error: error.message });
  }
});

app.post("/verify-image", upload.single("certificate"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Missing file" });
    }

    const hash = await decodeBarcodeFromImage(req.file.path);
    const result = await verifyByHash(hash);

    fs.unlink(req.file.path, () => {});
    return res.json({ ...result, decodedHash: hash });
  } catch (error) {
    fs.unlink(req.file?.path, () => {});
    return res.status(400).json({ error: error.message });
  }
});

app.get("/certificates/:hash/image", async (req, res) => {
  try {
    const cert = await Certificate.findOne({ certHash: req.params.hash }).lean();
    if (!cert) {
      return res.status(404).json({ error: "Certificate not found" });
    }
    return res.sendFile(cert.imagePath);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.get("/admin/certificates", authRequired, roleRequired(["admin"]), async (req, res) => {
  try {
    const items = await Certificate.find()
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();
    return res.json(items.map((item) => ({
      certHash: item.certHash,
      certificateId: item.certificateId,
      studentName: item.studentName,
      courseName: item.courseName,
      institution: item.institution,
      issueDate: item.issueDate,
      grade: item.grade,
      employeeName: item.employeeName || "",
      issuedAt: item.issuedAt,
      txHash: item.txHash,
      imageUrl: `${BASE_URL}/certificates/${item.certHash}/image`,
      isActive: item.isActive !== false,
      revokedAt: item.revokedAt,
      revokedReason: item.revokedReason || ""
    })));
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.get(["/employee/students", "/students"], authRequired, roleRequired(["admin", "employee"]), async (req, res) => {
  try {
    const items = await Certificate.find()
      .sort({ createdAt: -1 })
      .limit(1000)
      .lean();

    return res.json(items.map((item) => ({
      certHash: item.certHash,
      certificateId: item.certificateId,
      studentName: item.studentName,
      courseName: item.courseName,
      institution: item.institution,
      issueDate: item.issueDate,
      grade: item.grade,
      employeeName: item.employeeName || "",
      isActive: item.isActive !== false,
      revokedReason: item.revokedReason || ""
    })));
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.patch("/admin/certificates/:hash/status", authRequired, roleRequired(["admin"]), async (req, res) => {
  try {
    const { isActive, reason } = req.body;
    if (typeof isActive !== "boolean") {
      return res.status(400).json({ error: "isActive must be boolean" });
    }

    const update = {
      isActive,
      revokedAt: isActive ? null : new Date(),
      revokedReason: isActive ? "" : (reason || "")
    };

    const cert = await Certificate.findOneAndUpdate(
      { certHash: req.params.hash },
      update,
      { new: true }
    ).lean();

    if (!cert) {
      return res.status(404).json({ error: "Certificate not found" });
    }

    return res.json({
      certHash: cert.certHash,
      isActive: cert.isActive !== false,
      revokedAt: cert.revokedAt,
      revokedReason: cert.revokedReason || ""
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.delete("/admin/certificates/:hash", authRequired, roleRequired(["admin"]), async (req, res) => {
  try {
    const cert = await Certificate.findOneAndDelete({ certHash: req.params.hash }).lean();
    if (!cert) {
      return res.status(404).json({ error: "Certificate not found" });
    }
    if (cert.imagePath) {
      fs.unlink(cert.imagePath, () => {});
    }
    return res.json({ deleted: true });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

const port = process.env.PORT || 4000;

connectDatabase()
  .then(async () => {
    const adminUsername = process.env.DEFAULT_ADMIN_USERNAME || "admin";
    const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || "admin123";
    const existingAdmin = await AuthUser.findOne({ username: adminUsername }).lean();
    if (!existingAdmin) {
      const salt = generateSalt();
      await AuthUser.create({
        username: adminUsername,
        passwordSalt: salt,
        passwordHash: hashPassword(adminPassword, salt),
        role: "admin",
        isActive: true
      });
      console.log(`Default admin created: ${adminUsername}`);
    }

    app.listen(port, () => {
      console.log(`Backend listening on ${port}`);
    });
  })
  .catch((error) => {
    console.error("Failed to connect to MongoDB:", error.message);
    process.exit(1);
  });

app.get("/admin/users", authRequired, roleRequired(["admin"]), async (req, res) => {
  try {
    const users = await AuthUser.find().sort({ createdAt: -1 }).lean();
    return res.json(users.map((item) => ({
      id: String(item._id),
      username: item.username,
      role: item.role,
      isActive: item.isActive
    })));
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.post("/admin/users", authRequired, roleRequired(["admin"]), async (req, res) => {
  try {
    const { username, password, role } = req.body;
    if (!username || !password || !role) {
      return res.status(400).json({ error: "Missing fields" });
    }
    if (!["admin", "employee"].includes(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }
    const exists = await AuthUser.findOne({ username }).lean();
    if (exists) {
      return res.status(409).json({ error: "Username already exists" });
    }

    const salt = generateSalt();
    const user = await AuthUser.create({
      username,
      passwordSalt: salt,
      passwordHash: hashPassword(password, salt),
      role,
      isActive: true
    });

    return res.status(201).json({
      id: String(user._id),
      username: user.username,
      role: user.role,
      isActive: user.isActive
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.patch("/admin/users/:id", authRequired, roleRequired(["admin"]), async (req, res) => {
  try {
    const { isActive, role } = req.body;
    const update = {};
    if (typeof isActive === "boolean") update.isActive = isActive;
    if (role) {
      if (!["admin", "employee"].includes(role)) {
        return res.status(400).json({ error: "Invalid role" });
      }
      update.role = role;
    }
    const user = await AuthUser.findByIdAndUpdate(req.params.id, update, { new: true }).lean();
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    return res.json({
      id: String(user._id),
      username: user.username,
      role: user.role,
      isActive: user.isActive
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});
