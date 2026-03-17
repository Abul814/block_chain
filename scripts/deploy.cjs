const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("━".repeat(60));
  console.log("🦅 GarudaDeFi — Deploying All Contracts");
  console.log("━".repeat(60));
  console.log(`  Deployer : ${deployer.address}`);
  console.log(`  Network  : ${hre.network.name}`);
  console.log(`  Balance  : ${hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address))} ETH`);
  console.log("━".repeat(60));

  const deployed = {};

  // ── 1. GarudaToken (GDT) ──────────────────────────────────
  console.log("\n[1/7] Deploying GarudaToken (GDT)...");
  const GarudaToken = await hre.ethers.getContractFactory("GarudaToken");
  const initialSupply = 10_000_000; // 10M GDT
  const garudaToken = await GarudaToken.deploy(initialSupply);
  await garudaToken.waitForDeployment();
  deployed.GarudaToken = await garudaToken.getAddress();
  console.log(`  ✅ GarudaToken   → ${deployed.GarudaToken}`);
  console.log(`     Supply: ${initialSupply.toLocaleString()} GDT`);

  // ── 2. MockUSDC ───────────────────────────────────────────
  console.log("\n[2/7] Deploying MockUSDC...");
  const MockUSDC = await hre.ethers.getContractFactory("MockUSDC");
  const mockUSDC = await MockUSDC.deploy();
  await mockUSDC.waitForDeployment();
  deployed.MockUSDC = await mockUSDC.getAddress();
  console.log(`  ✅ MockUSDC      → ${deployed.MockUSDC}`);
  console.log(`     Supply: 1,000,000 USDC`);

  // ── 3. GarudaAMM (GDT ↔ USDC pair) ───────────────────────
  console.log("\n[3/7] Deploying GarudaAMM (GDT-USDC)...");
  const GarudaAMM = await hre.ethers.getContractFactory("GarudaAMM");
  const garudaAMM = await GarudaAMM.deploy(deployed.GarudaToken, deployed.MockUSDC);
  await garudaAMM.waitForDeployment();
  deployed.GarudaAMM = await garudaAMM.getAddress();
  console.log(`  ✅ GarudaAMM     → ${deployed.GarudaAMM}`);
  console.log(`     Pair: GDT / USDC`);

  // ── 4. GarudaLending (GDT as collateral) ──────────────────
  console.log("\n[4/7] Deploying GarudaLending...");
  const GarudaLending = await hre.ethers.getContractFactory("GarudaLending");
  const garudaLending = await GarudaLending.deploy(deployed.GarudaToken);
  await garudaLending.waitForDeployment();
  deployed.GarudaLending = await garudaLending.getAddress();
  console.log(`  ✅ GarudaLending  → ${deployed.GarudaLending}`);
  console.log(`     Asset: GDT`);

  // ── 5. GarudaFarming (Stake LP → Earn GDT) ───────────────
  //    stakingToken = AMM LP shares (we use AMM address as placeholder)
  //    rewardsToken = GDT
  console.log("\n[5/7] Deploying GarudaFarming...");
  const GarudaFarming = await hre.ethers.getContractFactory("GarudaFarming");
  const garudaFarming = await GarudaFarming.deploy(deployed.GarudaAMM, deployed.GarudaToken);
  await garudaFarming.waitForDeployment();
  deployed.GarudaFarming = await garudaFarming.getAddress();
  console.log(`  ✅ GarudaFarming  → ${deployed.GarudaFarming}`);
  console.log(`     Stake: AMM LP  →  Earn: GDT`);

  // ── 6. GarudaNFT ──────────────────────────────────────────
  console.log("\n[6/7] Deploying GarudaNFT...");
  const GarudaNFT = await hre.ethers.getContractFactory("GarudaNFT");
  const garudaNFT = await GarudaNFT.deploy();
  await garudaNFT.waitForDeployment();
  deployed.GarudaNFT = await garudaNFT.getAddress();
  console.log(`  ✅ GarudaNFT     → ${deployed.GarudaNFT}`);

  // ── 7. GarudaOptimizer ────────────────────────────────────
  console.log("\n[7/7] Deploying GarudaOptimizer...");
  const GarudaOptimizer = await hre.ethers.getContractFactory("GarudaOptimizer");
  const garudaOptimizer = await GarudaOptimizer.deploy();
  await garudaOptimizer.waitForDeployment();
  deployed.GarudaOptimizer = await garudaOptimizer.getAddress();
  console.log(`  ✅ GarudaOptimizer → ${deployed.GarudaOptimizer}`);

  // ── 8. GarudaDAO ──────────────────────────────────────────
  console.log("\n[8/8] Deploying GarudaDAO...");
  const GarudaDAO = await hre.ethers.getContractFactory("GarudaDAO");
  const garudaDAO = await GarudaDAO.deploy(deployed.GarudaToken);
  await garudaDAO.waitForDeployment();
  deployed.GarudaDAO = await garudaDAO.getAddress();
  console.log(`  ✅ GarudaDAO     → ${deployed.GarudaDAO}`);

  // ── Seed initial liquidity to AMM ─────────────────────────
  console.log("\n🌱 Seeding initial AMM liquidity...");
  const gdtAmount = hre.ethers.parseUnits("100000", 18); // 100K GDT
  const usdcAmount = hre.ethers.parseUnits("50000", 18);  // 50K USDC

  await garudaToken.approve(deployed.GarudaAMM, gdtAmount);
  await mockUSDC.approve(deployed.GarudaAMM, usdcAmount);
  await garudaAMM.addLiquidity(gdtAmount, usdcAmount);
  console.log("  ✅ Added 100,000 GDT + 50,000 USDC to AMM pool");

  // ── Fund Farming contract with reward tokens ──────────────
  console.log("\n🎁 Funding farming rewards...");
  const rewardAmount = hre.ethers.parseUnits("500000", 18); // 500K GDT
  await garudaToken.transfer(deployed.GarudaFarming, rewardAmount);
  console.log("  ✅ Transferred 500,000 GDT to Farming contract");

  // ── Create Initial DAO Proposal ───────────────────────────
  console.log("\n🏛️  Creating Initial DAO Proposal...");
  // Deployer needs to propose, so we use their GDT balance (which is huge right now)
  const proposalDescription = "Add WBTC as a new collateral type for lending";
  const votingDurationDays = 7;
  await garudaDAO.createProposal(proposalDescription, votingDurationDays);
  console.log(`  ✅ Proposed: "${proposalDescription}" for ${votingDurationDays} days`);

  // ── Summary ───────────────────────────────────────────────
  console.log("\n" + "━".repeat(60));
  console.log("🎉 ALL CONTRACTS DEPLOYED SUCCESSFULLY!");
  console.log("━".repeat(60));
  console.log("\n📋 Contract Addresses:");
  for (const [name, addr] of Object.entries(deployed)) {
    console.log(`  ${name.padEnd(18)} → ${addr}`);
  }
  console.log("\n" + "━".repeat(60));

  // ── Save addresses to JSON for frontend ───────────────────
  const fs = require("fs");
  const path = require("path");
  const addressesPath = path.join(__dirname, "..", "frontend", "src", "contracts");

  if (!fs.existsSync(addressesPath)) {
    fs.mkdirSync(addressesPath, { recursive: true });
  }

  const addressFile = path.join(addressesPath, "addresses.json");
  fs.writeFileSync(addressFile, JSON.stringify(deployed, null, 2));
  console.log(`\n💾 Addresses saved to: frontend/src/contracts/addresses.json`);

  // ── Save ABIs for frontend ────────────────────────────────
  const contractNames = [
    "GarudaToken", "MockUSDC", "GarudaAMM",
    "GarudaLending", "GarudaFarming", "GarudaNFT", "GarudaOptimizer", "GarudaDAO"
  ];

  for (const name of contractNames) {
    const artifact = await hre.artifacts.readArtifact(name);
    const abiFile = path.join(addressesPath, `${name}.json`);
    fs.writeFileSync(abiFile, JSON.stringify({ abi: artifact.abi }, null, 2));
  }
  console.log(`📄 ABIs saved to: frontend/src/contracts/*.json`);
  console.log("\n✨ Ready to connect frontend!\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Deployment failed:", error);
    process.exit(1);
  });
