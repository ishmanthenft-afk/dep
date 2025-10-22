import { ethers } from "ethers"
import { v4 as uuidv4 } from "uuid"
import { getDatabase } from "../db/init.js"
import { decryptPrivateKey } from "./encryption.js"

const BASIC_ERC20 = `
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract BasicToken is ERC20 {
    constructor(string memory name, string memory symbol, uint256 initialSupply) 
        ERC20(name, symbol) {
        _mint(msg.sender, initialSupply * 10 ** decimals());
    }
}
`

const ADVANCED_ERC20 = `
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract AdvancedToken is ERC20, Ownable {
    constructor(string memory name, string memory symbol, uint256 initialSupply) 
        ERC20(name, symbol) {
        _mint(msg.sender, initialSupply * 10 ** decimals());
    }

    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }

    function burn(uint256 amount) public {
        _burn(msg.sender, amount);
    }
}
`

export async function deployToken(userId, walletId, tokenData, passphrase) {
  const db = await getDatabase()

  // Get wallet
  const wallet = await db.get("SELECT address, encrypted_key, chain FROM wallets WHERE id = ? AND user_id = ?", [
    walletId,
    userId,
  ])

  if (!wallet) {
    throw new Error("Wallet not found")
  }

  // Decrypt private key
  const encrypted = JSON.parse(wallet.encrypted_key)
  const privateKey = decryptPrivateKey(encrypted, passphrase)

  // Get RPC URL
  const rpcUrl = getRpcUrl(wallet.chain)
  const provider = new ethers.JsonRpcProvider(rpcUrl)
  const signer = new ethers.Wallet(privateKey, provider)

  // Compile contract (simplified - in production use Hardhat)
  const contractCode = tokenData.type === "basic" ? BASIC_ERC20 : ADVANCED_ERC20

  // Deploy contract (mock deployment for demo)
  const deploymentId = uuidv4()
  const mockAddress = ethers.getAddress("0x" + Math.random().toString(16).slice(2, 42))
  const mockTxHash = "0x" + Math.random().toString(16).slice(2, 66)

  // Store deployment
  await db.run(
    `INSERT INTO token_deployments 
     (id, user_id, wallet_id, name, symbol, total_supply, contract_address, tx_hash, chain, token_type)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      deploymentId,
      userId,
      walletId,
      tokenData.name,
      tokenData.symbol,
      tokenData.supply,
      mockAddress,
      mockTxHash,
      wallet.chain,
      tokenData.type,
    ],
  )

  return {
    id: deploymentId,
    contractAddress: mockAddress,
    txHash: mockTxHash,
    name: tokenData.name,
    symbol: tokenData.symbol,
  }
}

export async function getMyTokens(userId) {
  const db = await getDatabase()
  const tokens = await db.all(
    "SELECT id, name, symbol, contract_address, tx_hash, chain, token_type FROM token_deployments WHERE user_id = ?",
    [userId],
  )
  return tokens
}

function getRpcUrl(chain) {
  const urls = {
    ethereum: process.env.ETH_RPC_URL,
    bsc: process.env.BSC_RPC_URL,
    base: process.env.BASE_RPC_URL,
  }
  return urls[chain] || urls.ethereum
}
