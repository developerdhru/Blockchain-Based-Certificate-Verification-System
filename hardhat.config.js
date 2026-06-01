require("dotenv").config();
require("@nomicfoundation/hardhat-toolbox");

const { PRIVATE_KEY, RPC_URL } = process.env;
const LOCAL_MNEMONIC = process.env.LOCAL_MNEMONIC || "test test test test test test test test test test test junk";

const networks = {
  hardhat: {
    accounts: {
      mnemonic: LOCAL_MNEMONIC
    }
  },
  localhost: {
    url: "http://127.0.0.1:8545",
    accounts: {
      mnemonic: LOCAL_MNEMONIC
    }
  }
};

if (RPC_URL && PRIVATE_KEY) {
  networks.sepolia = {
    url: RPC_URL,
    accounts: [PRIVATE_KEY]
  };
}

module.exports = {
  solidity: "0.8.20",
  networks
};
