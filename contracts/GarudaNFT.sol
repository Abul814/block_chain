// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title GarudaNFT
 * @dev NFT reward system for staking milestones.
 */
contract GarudaNFT is ERC721, ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;
    mapping(address => bool) public hasMinted;

    constructor() ERC721("Garuda Achievement", "GARUDA") Ownable(msg.sender) {}

    function claimEarlyAdopterNFT() public {
        require(!hasMinted[msg.sender], "Already claimed your NFT");
        hasMinted[msg.sender] = true;
        uint256 tokenId = _nextTokenId++;
        _safeMint(msg.sender, tokenId);
        // Default metadata URI for the badge
        _setTokenURI(tokenId, "ipfs://QmYy4uWeXZz2XfE8QZqTjXJvU3GXZhRz5YpQwQ2oX/early-adopter.json");
    }

    function safeMint(address to, string memory uri) public onlyOwner {
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
    }

    // The following functions are overrides required by Solidity.

    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
