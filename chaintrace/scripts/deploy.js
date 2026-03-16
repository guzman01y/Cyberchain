const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("\n🚀 Deploying ChainTrace contracts...");
  console.log("Deployer:", deployer.address);
  console.log("Balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH\n");

  // 1. Deploy ChainAccessControl
  console.log("1️⃣  Deploying ChainAccessControl...");
  const AccessControl = await ethers.getContractFactory("ChainAccessControl");
  const accessControl = await AccessControl.deploy();
  await accessControl.waitForDeployment();
  console.log("   ✅ ChainAccessControl:", await accessControl.getAddress());

  // 2. Deploy Traceability
  console.log("2️⃣  Deploying Traceability...");
  const Traceability = await ethers.getContractFactory("Traceability");
  const traceability = await Traceability.deploy();
  await traceability.waitForDeployment();
  console.log("   ✅ Traceability:", await traceability.getAddress());

  // 3. Deploy Certification
  console.log("3️⃣  Deploying Certification...");
  const Certification = await ethers.getContractFactory("Certification");
  const certification = await Certification.deploy();
  await certification.waitForDeployment();
  console.log("   ✅ Certification:", await certification.getAddress());

  // Save addresses to frontend & backend
  const addresses = {
    network: "localhost",
    chainId: 31337,
    deployer: deployer.address,
    deployedAt: new Date().toISOString(),
    contracts: {
      ChainAccessControl: await accessControl.getAddress(),
      Traceability:       await traceability.getAddress(),
      Certification:      await certification.getAddress()
    }
  };

  const frontendConfig = path.join(__dirname, "../frontend/src/utils/contractAddresses.json");
  const backendConfig  = path.join(__dirname, "../backend/src/utils/contractAddresses.json");

  fs.writeFileSync(frontendConfig, JSON.stringify(addresses, null, 2));
  fs.writeFileSync(backendConfig,  JSON.stringify(addresses, null, 2));
  console.log("\n📝 Addresses saved to frontend & backend");

  // Copy ABIs to frontend/backend
  const contracts = ["Traceability", "Certification", "ChainAccessControl"];
  for (const name of contracts) {
    const artifact = JSON.parse(
      fs.readFileSync(path.join(__dirname, `../artifacts/contracts/${name}.sol/${name}.json`))
    );
    const abi = JSON.stringify({ abi: artifact.abi }, null, 2);
    fs.writeFileSync(path.join(__dirname, `../frontend/src/utils/abis/${name}.json`), abi);
    fs.writeFileSync(path.join(__dirname, `../backend/src/utils/abis/${name}.json`), abi);
  }
  console.log("📦 ABIs copied to frontend & backend\n");

  console.log("✅ All contracts deployed successfully!\n");
  console.log("Next steps:");
  console.log("  cd frontend && npm start");
  console.log("  cd backend  && npm run dev\n");
}

main().catch((err) => { console.error(err); process.exit(1); });
