import { hashPassphrase, verifyPassphrase, encryptPrivateKey, decryptPrivateKey } from "../src/lib/encryption.js"

describe("Encryption", () => {
  test("should hash and verify passphrase", async () => {
    const passphrase = "test-passphrase-123"
    const { hash, salt } = await hashPassphrase(passphrase)

    expect(hash).toBeDefined()
    expect(salt).toBeDefined()

    const isValid = await verifyPassphrase(passphrase, hash)
    expect(isValid).toBe(true)
  })

  test("should encrypt and decrypt private key", () => {
    const privateKey = "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef"
    const passphrase = "test-passphrase"

    const encrypted = encryptPrivateKey(privateKey, passphrase)
    expect(encrypted.ciphertext).toBeDefined()
    expect(encrypted.iv).toBeDefined()
    expect(encrypted.authTag).toBeDefined()

    const decrypted = decryptPrivateKey(encrypted, passphrase)
    expect(decrypted).toBe(privateKey)
  })
})
