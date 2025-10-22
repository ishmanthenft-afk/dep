import { ethers } from "ethers"
import { v4 as uuidv4 } from "uuid"
import { getDatabase } from "../db/init.js"
import { encryptPrivateKey, decryptPrivateKey } from "./encryption.js"

export async function createWallet(userId, walletName, passphrase) {
  const db = await getDatabase()

  // Check wallet limit
  const walletCount = await db.get("SELECT COUNT(*) as count FROM wallets WHERE user_id = ? AND deleted_at IS NULL", [
    userId,
  ])

  if (walletCount.count >= 10) {
    throw new Error("Maximum 10 wallets per user")
  }

  // Generate new wallet
  const wallet = ethers.Wallet.createRandom()
  const walletId = uuidv4()

  // Encrypt private key
  const encrypted = encryptPrivateKey(wallet.privateKey, passphrase)

  // Store in database
  await db.run(
    `INSERT INTO wallets (id, user_id, name, address, encrypted_key, chain)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [walletId, userId, walletName, wallet.address, JSON.stringify(encrypted), "ethereum"],
  )

  return {
    id: walletId,
    name: walletName,
    address: wallet.address,
    chain: "ethereum",
  }
}

export async function importWallet(userId, privateKey, walletName, passphrase, chain = "ethereum") {
  const db = await getDatabase()

  // Check wallet limit
  const walletCount = await db.get("SELECT COUNT(*) as count FROM wallets WHERE user_id = ? AND deleted_at IS NULL", [
    userId,
  ])

  if (walletCount.count >= 10) {
    throw new Error("Maximum 10 wallets per user")
  }

  // Validate private key
  let wallet
  try {
    wallet = new ethers.Wallet(privateKey)
  } catch (error) {
    throw new Error("Invalid private key")
  }

  const walletId = uuidv4()
  const encrypted = encryptPrivateKey(privateKey, passphrase)

  await db.run(
    `INSERT INTO wallets (id, user_id, name, address, encrypted_key, chain)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [walletId, userId, walletName, wallet.address, JSON.stringify(encrypted), chain],
  )

  return {
    id: walletId,
    name: walletName,
    address: wallet.address,
    chain,
  }
}

export async function listWallets(userId) {
  const db = await getDatabase()
  const wallets = await db.all(
    "SELECT id, name, address, chain FROM wallets WHERE user_id = ? AND deleted_at IS NULL",
    [userId],
  )
  return wallets
}

export async function deleteWallet(userId, walletId) {
  const db = await getDatabase()
  await db.run("UPDATE wallets SET deleted_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?", [walletId, userId])
}

export async function exportWallet(userId, walletId, passphrase) {
  const db = await getDatabase()
  const wallet = await db.get("SELECT encrypted_key FROM wallets WHERE id = ? AND user_id = ?", [walletId, userId])

  if (!wallet) {
    throw new Error("Wallet not found")
  }

  const encrypted = JSON.parse(wallet.encrypted_key)
  const privateKey = decryptPrivateKey(encrypted, passphrase)
  return privateKey
}
