const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

function updateEnvFile(envPath, key, value) {
  if (!fs.existsSync(envPath)) {
    return;
  }

  const content = fs.readFileSync(envPath, "utf8");
  const line = `${key}=${value}`;
  const pattern = new RegExp(`^${key}=.*$`, "m");

  const next = pattern.test(content)
    ? content.replace(pattern, line)
    : `${content.trimEnd()}\n${line}\n`;

  fs.writeFileSync(envPath, next, "utf8");
}

async function main() {
  const Registry = await hre.ethers.getContractFactory("CertificateRegistry");
  const registry = await Registry.deploy();
  await registry.waitForDeployment();

  const address = await registry.getAddress();
  console.log("CertificateRegistry deployed to:", address);

  const rootEnv = path.join(__dirname, "..", ".env");
  const backendEnv = path.join(__dirname, "..", "backend", ".env");
  updateEnvFile(rootEnv, "CONTRACT_ADDRESS", address);
  updateEnvFile(backendEnv, "CONTRACT_ADDRESS", address);
  console.log("Updated CONTRACT_ADDRESS in .env files");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
