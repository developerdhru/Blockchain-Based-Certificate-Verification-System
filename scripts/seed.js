const hre = require("hardhat");
const crypto = require("crypto");

function hashCertificate({ studentName, courseName, institution, certificateId }) {
  const payload = `${studentName}|${courseName}|${institution}|${certificateId}`;
  return "0x" + crypto.createHash("sha256").update(payload).digest("hex");
}

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const Registry = await hre.ethers.getContractFactory("CertificateRegistry");
  const address = process.env.CONTRACT_ADDRESS;
  if (!address) throw new Error("CONTRACT_ADDRESS missing in .env");

  const registry = Registry.attach(address);

  const cert = {
    studentName: "Ada Lovelace",
    courseName: "Blockchain Fundamentals",
    institution: "SJCE",
    certificateId: "CERT-2026-001"
  };

  const certHash = hashCertificate(cert);
  const tx = await registry.connect(deployer).issueCertificate(
    certHash,
    cert.studentName,
    cert.courseName,
    cert.institution
  );
  await tx.wait();

  console.log("Seeded certificate hash:", certHash);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
