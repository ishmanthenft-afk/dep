import sqlite3 from "sqlite3"
import { open } from "sqlite"
import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

let db = null

export async function initializeDatabase() {
  if (db) return db

  const dbPath = process.env.DATABASE_URL?.replace("sqlite:", "") || path.join(__dirname, "../../tokenforge.db")

  db = await open({
    filename: dbPath,
    driver: sqlite3.Database,
  })

  await db.exec("PRAGMA foreign_keys = ON")
  console.log("✅ Database initialized")
  return db
}

export async function getDatabase() {
  if (!db) {
    await initializeDatabase()
  }
  return db
}
