const { ethers } = require("ethers");
const fs          = require("fs");
const path        = require("path");

let provider, signer, traceContract, certContract;

function loadContracts() {
  const addresses = JSON.parse(
    fs.readFileSync(path.join(__dirname, "contractAddresses.json"))
  );
  const TraceABI = JSON.parse(
    fs.readFileSync(path.join(__dirname, "abis/Traceability.json"))
  );
  const CertABI = JSON.parse(
    fs.readFileSync(path.join(__dirname, "abis/Certification.json"))
  );

  provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
  signer   = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

  traceContract = new ethers.Contract(
    addresses.contracts.Traceability, TraceABI.abi, signer
  );
  certContract = new ethers.Contract(
    addresses.contracts.Certification, CertABI.abi, signer
  );

  console.log("✅ Blockchain service initialized");
}

try { loadContracts(); } catch (e) {
  console.warn("⚠️  Contracts not deployed yet. Run: npm run deploy:local");
}

module.exports = { provider, signer, traceContract, certContract };
