// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title GarudaOptimizer
 * @dev Simulated AI Yield Optimizer. 
 * In a real-world scenario, this would interact with an off-chain AI model via an Oracle.
 */
contract GarudaOptimizer is Ownable {
    struct PoolInfo {
        address poolAddress;
        uint256 apy;
        uint256 riskLevel; // 0 = Low, 1 = Medium, 2 = High
        string name;
    }

    PoolInfo[] public pools;

    constructor() Ownable(msg.sender) {
        // Mock data
        pools.push(PoolInfo(address(0x1), 1200, 0, "MATIC-GDT"));
        pools.push(PoolInfo(address(0x2), 1500, 1, "ETH-GDT"));
        pools.push(PoolInfo(address(0x3), 800, 0, "USDC-GDT"));
    }

    function addPool(address _pool, uint256 _apy, uint256 _risk, string memory _name) external onlyOwner {
        pools.push(PoolInfo(_pool, _apy, _risk, _name));
    }

    /**
     * @dev Simple on-chain logic to suggest best pool based on APY/Risk ratio.
     * Higher APY is better, but we weigh risk.
     */
    function suggestBestPool() external view returns (address, uint256, string memory) {
        uint256 bestScore = 0;
        uint256 bestIndex = 0;

        for (uint256 i = 0; i < pools.length; i++) {
            // Simulated score: higher APY and lower risk is better
            uint256 score = pools[i].apy / (pools[i].riskLevel + 1);
            if (score > bestScore) {
                bestScore = score;
                bestIndex = i;
            }
        }

        PoolInfo memory best = pools[bestIndex];
        return (best.poolAddress, best.apy, best.name);
    }
}
