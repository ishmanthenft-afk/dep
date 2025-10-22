import crypto from "crypto"
import argon2 from "argon2"

const ALGORITHM = "aes-256-gcm"
const SALT_LENGTH = 32
const TAG_LENGTH = 16
const IV_LENGTH = 12

export async function hashPassphrase(passphrase, salt = null) {
  if (!salt) {
    salt = crypto.randomBytes(SALT_LENGTH).toString("hex")
  }

  const hash = await argon2.hash(passphrase, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
    salt: Buffer.from(salt, "hex"),
  })

  return { hash, salt }
}

export async function verifyPassphrase(passphrase, hash) {
  return await argon2.verify(hash, passphrase)
}

export function encryptPrivateKey(privateKey, passphrase) {
  const iv = crypto.randomBytes(IV_LENGTH)
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(passphrase.slice(0, 32)), iv)

  let encrypted = cipher.update(privateKey, "utf8", "hex")
  encrypted += cipher.final("hex")

  const authTag = cipher.getAuthTag()

  return {
    ciphertext: encrypted,
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
  }
}

export function decryptPrivateKey(encryptedData, passphrase) {
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    Buffer.from(passphrase.slice(0, 32)),
    Buffer.from(encryptedData.iv, "hex"),
  )

  decipher.setAuthTag(Buffer.from(encryptedData.authTag, "hex"))

  let decrypted = decipher.update(encryptedData.ciphertext, "hex", "utf8")
  decrypted += decipher.final("utf8")

  return decrypted
}
