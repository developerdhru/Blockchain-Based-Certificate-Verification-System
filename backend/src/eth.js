const ethersImport = require("ethers");
const ethers = ethersImport.ethers || ethersImport;

function createJsonRpcProvider(url) {
  if (ethers.providers && ethers.providers.JsonRpcProvider) {
    return new ethers.providers.JsonRpcProvider(url);
  }
  return new ethers.JsonRpcProvider(url);
}

function createWalletFromMnemonic(mnemonic, provider) {
  if (ethers.Wallet && typeof ethers.Wallet.fromMnemonic === "function") {
    return ethers.Wallet.fromMnemonic(mnemonic).connect(provider);
  }
  if (ethers.Wallet && typeof ethers.Wallet.fromPhrase === "function") {
    return ethers.Wallet.fromPhrase(mnemonic).connect(provider);
  }
  if (ethers.HDNodeWallet && typeof ethers.HDNodeWallet.fromPhrase === "function") {
    return ethers.HDNodeWallet.fromPhrase(mnemonic).connect(provider);
  }
  throw new Error("Unable to derive wallet from mnemonic with installed ethers version");
}

function getProvider() {
  return createJsonRpcProvider(process.env.RPC_URL);
}

function getSigner() {
  const provider = getProvider();
  const privateKey = process.env.PRIVATE_KEY;
  if (privateKey) {
    return new ethers.Wallet(privateKey, provider);
  }

  const mnemonic = process.env.LOCAL_MNEMONIC || process.env.MNEMONIC;
  if (mnemonic) {
    return createWalletFromMnemonic(mnemonic, provider);
  }

  throw new Error("Set PRIVATE_KEY or LOCAL_MNEMONIC/MNEMONIC in backend .env");
}

async function getRegistryContract(abi) {
  const address = process.env.CONTRACT_ADDRESS;
  if (!address) throw new Error("CONTRACT_ADDRESS is not set");
  const provider = getProvider();
  const code = await provider.getCode(address);
  if (!code || code === "0x") {
    throw new Error("No contract deployed at CONTRACT_ADDRESS on RPC_URL. Restarted local chain requires redeploy.");
  }
  const signer = getSigner();
  return new ethers.Contract(address, abi, signer);
}

module.exports = {
  getProvider,
  getSigner,
  getRegistryContract
};
