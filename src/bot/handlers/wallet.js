import { getDatabase } from "../../db/init.js"
import { createWallet, listWallets } from "../../lib/wallet.js"

export function walletHandler(bot) {
  bot.action("wallet_menu", async (ctx) => {
    const walletMenu = {
      reply_markup: {
        inline_keyboard: [
          [{ text: "➕ Create New Wallet", callback_data: "create_wallet" }],
          [{ text: "📥 Import Wallet", callback_data: "import_wallet" }],
          [{ text: "📜 List Wallets", callback_data: "list_wallets" }],
          [{ text: "◀️ Back", callback_data: "back_main" }],
        ],
      },
    }
    await ctx.editMessageText("💼 Wallet Manager\nCreate, import, or manage up to 10 wallets.", walletMenu)
  })

  bot.action("create_wallet", async (ctx) => {
    await ctx.reply("Enter wallet name:")
    ctx.session = ctx.session || {}
    ctx.session.action = "create_wallet"
  })

  bot.action("list_wallets", async (ctx) => {
    const db = await getDatabase()
    const user = await db.get("SELECT id FROM users WHERE telegram_id = ?", [ctx.from.id])

    if (!user) {
      await ctx.reply("User not found")
      return
    }

    const wallets = await listWallets(user.id)

    if (wallets.length === 0) {
      await ctx.reply("No wallets found. Create one to get started!")
      return
    }

    let walletList = "📜 Your Wallets:\n\n"
    wallets.forEach((w, i) => {
      walletList += `#${i + 1} - ${w.name}\n${w.address.slice(0, 6)}...${w.address.slice(-4)}\nNetwork: ${w.chain}\n\n`
    })

    await ctx.reply(walletList)
  })

  bot.action("back_main", async (ctx) => {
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
    await ctx.editMessageText(
      "👋 Welcome to TokenForge Bot!\nManage wallets, create tokens, and deploy on ETH/BSC/Base.",
      mainMenu,
    )
  })

  bot.on("text", async (ctx) => {
    if (ctx.session?.action === "create_wallet") {
      const walletName = ctx.message.text
      const db = await getDatabase()
      const user = await db.get("SELECT id FROM users WHERE telegram_id = ?", [ctx.from.id])

      try {
        const wallet = await createWallet(user.id, walletName, ctx.from.id.toString())
        await ctx.reply(`✅ Wallet created!\nName: ${wallet.name}\nAddress: ${wallet.address}`)
        ctx.session.action = null
      } catch (error) {
        await ctx.reply(`❌ Error: ${error.message}`)
      }
    }
  })
}
