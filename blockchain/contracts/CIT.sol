// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract CIT is ERC20, Ownable {
    constructor(address initialOwner) ERC20("CineChain Token", "CIT") Ownable(initialOwner) {
        _mint(initialOwner, 1000000 * 10**decimals()); // Mint 1M CIT to owner
    }

    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
}