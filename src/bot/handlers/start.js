import { getDatabase } from "../../db/init.js"
import { v4 as uuidv4 } from "uuid"
import { hashPassphrase } from "../../lib/encryption.js"

export function startHandler(bot) {
  bot.command("start", async (ctx) => {
    const telegramId = ctx.from.id
    const db = await getDatabase()

    // Check if user exists
    let user = await db.get("SELECT id FROM users WHERE telegram_id = ?", [telegramId])

    if (!user) {
      const userId = uuidv4()
      const { hash, salt } = await hashPassphrase(telegramId.toString())

      await db.run("INSERT INTO users (id, telegram_id, passphrase_salt) VALUES (?, ?, ?)", [userId, telegramId, salt])

      user = { id: userId }
    }

    const mainMenu = {
      reply_markup: {
        inline_keyboard: [
          [{ text: "💼 Wallets", callback_data: "wallet_menu" }],
          [{ text: "🪙 Create Token", callback_data: "token_menu" }],
          [{ text: "📊 My Tokens", callback_data: "my_tokens" }],
          [{ text: "⚙️ Settings", callback_data: "settings" }],
          [{ text: "❓ Help", callback_data: "help" }],
        ],
      },
    }

    await ctx.reply(
      "👋 Welcome to TokenForge Bot!\nManage wallets, create tokens, and deploy on ETH/BSC/Base.",
      mainMenu,
    )
  })

  bot.action("help", async (ctx) => {
    const helpText = `
❓ TokenForge Bot Help

💼 Wallets: Create, import, and manage up to 10 encrypted wallets
🪙 Create Token: Deploy ERC-20 tokens (Basic or Advanced)
📊 My Tokens: View all your deployed tokens
⚙️ Settings: Manage your account settings

All private keys are encrypted with Argon2id + AES-256-GCM for maximum security.
    `
    await ctx.reply(helpText)
  })
}
