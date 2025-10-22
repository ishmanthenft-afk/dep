import { initializeDatabase, getDatabase } from "./init.js"
import { schema } from "./schema.js"

async function migrate() {
  try {
    await initializeDatabase()
    const db = await getDatabase()

    await db.exec(schema)
    console.log("✅ Database migration completed successfully")
    process.exit(0)
  } catch (error) {
    console.error("❌ Migration failed:", error)
    process.exit(1)
  }
}

migrate()
