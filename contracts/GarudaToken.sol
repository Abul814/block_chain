// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title GarudaToken
 * @dev Governance and Utility token for GarudaDeFi Super App.
 * Includes reentrancy protection and burnable features.
 */
contract GarudaToken is ERC20, ERC20Burnable, Ownable, ReentrancyGuard {
    constructor(uint256 initialSupply) ERC20("Garuda Token", "GDT") Ownable(msg.sender) {
        _mint(msg.sender, initialSupply * 10**decimals());
    }

    /**
     * @dev Mint new tokens - Restricted to owner (DAO/Governance later)
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
}
