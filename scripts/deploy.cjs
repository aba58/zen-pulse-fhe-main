const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Deploying Zen Pulse Anti-Stress Contract...\n");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying with account:", deployer.address);

  // Get account balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "ETH\n");

  // Deploy the contract
  console.log("🔨 Deploying AntiStressMode contract...");
  const AntiStressMode = await ethers.getContractFactory("AntiStressMode");
  const contract = await AntiStressMode.deploy();

  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();

  console.log("✅ AntiStressMode deployed to:", contractAddress);
  console.log("\n📋 Contract Details:");
  console.log("   - Owner:", await contract.owner());
  console.log("   - Version:", await contract.version());

  // Set default policy
  console.log("\n⚙️  Setting default policy...");
  const tx = await contract.setDefaultPolicy();
  await tx.wait();

  const policy = await contract.policy();
  console.log("✅ Default policy set:");
  console.log("   - BPM Threshold:", policy.bpmThreshold.toString());
  console.log("   - Stress Threshold:", policy.stressMinThreshold.toString(), "minutes");
  console.log("   - Mode:", policy.mode === 0 ? "OR" : "AND");

  // Save deployment info
  console.log("\n📄 Save this information:");
  console.log("╔══════════════════════════════════════════════════════╗");
  console.log("║  Contract Address:", contractAddress.padEnd(34), "║");
  console.log("╚══════════════════════════════════════════════════════╝");

  console.log("\n💡 Next steps:");
  console.log("   1. Update your .env file:");
  console.log(`      VITE_CONTRACT_ADDRESS=${contractAddress}`);
  console.log("   2. Verify the contract on Etherscan (if on testnet/mainnet):");
  console.log(`      npx hardhat verify --network sepolia ${contractAddress}`);
  console.log("   3. Test the contract functions\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
