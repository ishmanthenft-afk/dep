import { createWallet } from "../src/lib/wallet.js"
import { initializeDatabase } from "../src/db/init.js"

describe("Wallet Management", () => {
  beforeAll(async () => {
    await initializeDatabase()
  })

  test("should create wallet", async () => {
    const userId = "test-user-123"
    const wallet = await createWallet(userId, "Test Wallet", "passphrase")

    expect(wallet.id).toBeDefined()
    expect(wallet.name).toBe("Test Wallet")
    expect(wallet.address).toBeDefined()
  })

  test("should enforce 10 wallet limit", async () => {
    const userId = "test-user-limit"

    for (let i = 0; i < 10; i++) {
      await createWallet(userId, `Wallet ${i}`, "passphrase")
    }

    expect(async () => {
      await createWallet(userId, "Wallet 11", "passphrase")
    }).rejects.toThrow("Maximum 10 wallets per user")
  })
})
