const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("GarudaDeFi Protocol Tests", function () {
  let owner, user1, user2;
  let garudaToken, mockUSDC, garudaAMM, garudaLending, garudaFarming, garudaOptimizer, garudaNFT;

  const INITIAL_SUPPLY = ethers.parseUnits("1000000", 18);
  const GDT_FAUCET_AMOUNT = ethers.parseUnits("10000", 18);
  const USDC_FAUCET_AMOUNT = ethers.parseUnits("10000", 18);

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    // 1. Deploy Tokens
    const GarudaToken = await ethers.getContractFactory("GarudaToken");
    garudaToken = await GarudaToken.deploy(INITIAL_SUPPLY);

    const MockUSDC = await ethers.getContractFactory("MockUSDC");
    mockUSDC = await MockUSDC.deploy();

    // 2. Deploy Automated Market Maker (AMM)
    const GarudaAMM = await ethers.getContractFactory("GarudaAMM");
    garudaAMM = await GarudaAMM.deploy(await garudaToken.getAddress(), await mockUSDC.getAddress());

    // 3. Deploy Lending & Borrowing
    const GarudaLending = await ethers.getContractFactory("GarudaLending");
    garudaLending = await GarudaLending.deploy(await garudaToken.getAddress());

    // 4. Deploy Yield Farming
    const GarudaFarming = await ethers.getContractFactory("GarudaFarming");
    garudaFarming = await GarudaFarming.deploy(await garudaAMM.getAddress(), await garudaToken.getAddress());

    // 5. Deploy Yield Optimizer (AI-Simulated)
    const GarudaOptimizer = await ethers.getContractFactory("GarudaOptimizer");
    garudaOptimizer = await GarudaOptimizer.deploy();

    // 6. Deploy Gamified NFT
    const GarudaNFT = await ethers.getContractFactory("GarudaNFT");
    garudaNFT = await GarudaNFT.deploy();

    // Setup: Fund user1 with GDT and USDC
    await garudaToken.transfer(user1.address, GDT_FAUCET_AMOUNT);
    await mockUSDC.transfer(user1.address, USDC_FAUCET_AMOUNT);
    
    // Setup: Initial Liquidity by Owner to bootstrap AMM
    await garudaToken.approve(await garudaAMM.getAddress(), ethers.parseUnits("10000", 18));
    await mockUSDC.approve(await garudaAMM.getAddress(), ethers.parseUnits("10000", 18));
    await garudaAMM.addLiquidity(ethers.parseUnits("10000", 18), ethers.parseUnits("10000", 18));

    // Fund Farming Contract with GDT rewards
    await garudaToken.transfer(await garudaFarming.getAddress(), ethers.parseUnits("50000", 18));
  });

  describe("Token & Balances", function () {
    it("Should assign the initial supply of GDT to the owner", async function () {
      const ownerBalance = await garudaToken.balanceOf(owner.address);
      expect(ownerBalance).to.be.above(0);
    });

    it("Should successfully fund User1 with GDT and USDC", async function () {
      expect(await garudaToken.balanceOf(user1.address)).to.equal(GDT_FAUCET_AMOUNT);
      expect(await mockUSDC.balanceOf(user1.address)).to.equal(USDC_FAUCET_AMOUNT);
    });
  });

  describe("GarudaAMM (Swap & Liquidity)", function () {
    it("Should allow a user to add liquidity and receive LP tokens", async function () {
      const gdtAmt = ethers.parseUnits("100", 18);
      const usdcAmt = ethers.parseUnits("100", 18);

      // User1 approves AMM to spend tokens
      await garudaToken.connect(user1).approve(await garudaAMM.getAddress(), gdtAmt);
      await mockUSDC.connect(user1).approve(await garudaAMM.getAddress(), usdcAmt);

      // User1 adds liquidity
      await garudaAMM.connect(user1).addLiquidity(gdtAmt, usdcAmt);

      const lpBalance = await garudaAMM.balanceOf(user1.address);
      expect(lpBalance).to.be.above(0);
    });

    it("Should calculate expected output with 0.3% fee and allow swapping GDT for USDC", async function () {
      const swapAmt = ethers.parseUnits("100", 18);
      
      const resA = await garudaAMM.reserveA();
      const resB = await garudaAMM.reserveB();
      
      // Calculate expected output: (amountIn * 997 * reserveB) / (reserveA * 1000 + amountIn * 997)
      const amountInWithFee = swapAmt * 997n;
      const expectedOut = (amountInWithFee * resB) / (resA * 1000n + amountInWithFee);

      await garudaToken.connect(user1).approve(await garudaAMM.getAddress(), swapAmt);
      const initialUsdc = await mockUSDC.balanceOf(user1.address);
      
      await garudaAMM.connect(user1).swap(await garudaToken.getAddress(), swapAmt);
      
      const finalUsdc = await mockUSDC.balanceOf(user1.address);
      expect(finalUsdc - initialUsdc).to.equal(expectedOut);
    });
  });

  describe("GarudaLending", function () {
    it("Should allow user to deposit GDT as collateral", async function () {
      const depositAmt = ethers.parseUnits("500", 18);
      
      await garudaToken.connect(user1).approve(await garudaLending.getAddress(), depositAmt);
      await garudaLending.connect(user1).deposit(depositAmt);

      expect(await garudaLending.deposits(user1.address)).to.equal(depositAmt);
    });

    it("Should allow borrowing up to 80% LTV against collateral and failing above LTV", async function () {
      const depositAmt = ethers.parseUnits("1000", 18);
      
      // Deposit
      await garudaToken.connect(user1).approve(await garudaLending.getAddress(), depositAmt);
      await garudaLending.connect(user1).deposit(depositAmt);

      // Borrow exact 80% LTV should pass (800 GDT)
      const validBorrow = ethers.parseUnits("800", 18);
      await garudaLending.connect(user1).borrow(validBorrow);
      expect(await garudaLending.borrows(user1.address)).to.equal(validBorrow);

      // Borrow more should fail
      const invalidBorrow = ethers.parseUnits("50", 18);
      await expect(garudaLending.connect(user1).borrow(invalidBorrow)).to.be.revertedWith("Insufficient collateral");
    });

    it("Should prevent borrowing without collateral", async function () {
       const borrowAmt = ethers.parseUnits("100", 18);
       await expect(garudaLending.connect(user2).borrow(borrowAmt)).to.be.revertedWith("Insufficient collateral");
    });
  });

  describe("GarudaFarming (Yield)", function () {
    it("Should allow staking LP tokens and viewing balance", async function () {
      // First, get LP tokens
      const gdtAmt = ethers.parseUnits("100", 18);
      const usdcAmt = ethers.parseUnits("100", 18);
      await garudaToken.connect(user1).approve(await garudaAMM.getAddress(), gdtAmt);
      await mockUSDC.connect(user1).approve(await garudaAMM.getAddress(), usdcAmt);
      await garudaAMM.connect(user1).addLiquidity(gdtAmt, usdcAmt);
      const lpBalance = await garudaAMM.balanceOf(user1.address);

      // Stake all LP tokens
      await garudaAMM.connect(user1).approve(await garudaFarming.getAddress(), lpBalance);
      await garudaFarming.connect(user1).stake(lpBalance);

      expect(await garudaFarming.balanceOf(user1.address)).to.equal(lpBalance);
    });
  });

  describe("GarudaOptimizer (AI Yield)", function () {
    it("Should return a suggested pool with an APY", async function () {
      const [poolAddress, apy, name] = await garudaOptimizer.suggestBestPool();
      expect(apy).to.be.above(0);
      expect(name).to.not.be.empty;
    });
  });

  describe("GarudaNFT (Rewards)", function () {
    it("Should allow a user to claim an exclusive early adopter NFT exactly once", async function () {
      // User 1 claims
      await garudaNFT.connect(user1).claimEarlyAdopterNFT();
      expect(await garudaNFT.hasMinted(user1.address)).to.be.true;
      
      // User 1 tries to claim again, should revert
      await expect(garudaNFT.connect(user1).claimEarlyAdopterNFT()).to.be.revertedWith("Already claimed your NFT");

      // Check NFT balance
      const balance = await garudaNFT.balanceOf(user1.address);
      expect(balance).to.equal(1n);
    });
  });
});
