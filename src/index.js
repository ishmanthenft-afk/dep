import dotenv from "dotenv"
import { Telegraf } from "telegraf"
import express from "express"
import { initializeDatabase } from "./db/init.js"
import { setupBotHandlers } from "./bot/handlers/index.js"

dotenv.config()

const app = express()
app.use(express.json())

const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN)

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() })
})

app.get("/metrics", (req, res) => {
  res.status(200).json({
    status: "running",
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    timestamp: new Date().toISOString(),
  })
})

// Initialize database
try {
  await initializeDatabase()
  console.log("✅ Database initialized successfully")
} catch (error) {
  console.error("❌ Database initialization failed:", error.message)
  process.exit(1)
}

// Setup bot handlers
setupBotHandlers(bot)

const WEBHOOK_URL = process.env.WEBHOOK_URL
const USE_WEBHOOK = process.env.USE_WEBHOOK === "true" && WEBHOOK_URL

if (USE_WEBHOOK) {
  console.log("🔗 Starting bot in webhook mode...")
  app.post(`/bot/${process.env.TELEGRAM_BOT_TOKEN}`, (req, res) => {
    bot.handleUpdate(req.body, res)
  })
  bot.telegram.setWebhook(`${WEBHOOK_URL}/bot/${process.env.TELEGRAM_BOT_TOKEN}`)
  console.log(`✅ Webhook set to: ${WEBHOOK_URL}`)
} else {
  console.log("📡 Starting bot in polling mode...")
  bot.launch()
}

console.log("✅ TokenForge Bot is running.")
console.log("Listening for Telegram messages...")

// Start Express server
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`✅ Express server running on port ${PORT}`)
  console.log(`📊 Health check: http://localhost:${PORT}/health`)
  console.log(`📈 Metrics: http://localhost:${PORT}/metrics`)
})

// Enable graceful stop
process.once("SIGINT", () => {
  console.log("🛑 Shutting down gracefully...")
  bot.stop("SIGINT")
})
process.once("SIGTERM", () => {
  console.log("🛑 Shutting down gracefully...")
  bot.stop("SIGTERM")
})

process.on("uncaughtException", (error) => {
  console.error("❌ Uncaught Exception:", error)
  process.exit(1)
})

process.on("unhandledRejection", (reason, promise) => {
  console.error("❌ Unhandled Rejection at:", promise, "reason:", reason)
})
