import { initializeDatabase } from "../src/db/init.js"
import { schema } from "../src/db/schema.js"

async function setup() {
  console.log("Setting up TokenForge Bot...")

  try {
    const db = await initializeDatabase()
    await db.exec(schema)
    console.log("✅ Database setup complete")
    console.log("✅ TokenForge Bot is ready to run")
    console.log("Run: npm start")
  } catch (error) {
    console.error("Setup failed:", error)
    process.exit(1)
  }
}

setup()
