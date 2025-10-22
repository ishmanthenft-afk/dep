import { getDatabase } from "../../db/init.js"
import { deployToken, getMyTokens } from "../../lib/token.js"
import { listWallets } from "../../lib/wallet.js"

export function tokenHandler(bot) {
  bot.action("token_menu", async (ctx) => {
    const tokenMenu = {
      reply_markup: {
        inline_keyboard: [
          [{ text: "🔹 Basic ERC-20", callback_data: "token_basic" }],
          [{ text: "🔸 Advanced Token", callback_data: "token_advanced" }],
          [{ text: "◀️ Back", callback_data: "back_main" }],
        ],
      },
    }
    await ctx.editMessageText("Choose token type:", tokenMenu)
  })

  bot.action("token_basic", async (ctx) => {
    ctx.session = ctx.session || {}
    ctx.session.tokenType = "basic"
    await ctx.reply("Enter token name:")
    ctx.session.action = "token_name"
  })

  bot.action("token_advanced", async (ctx) => {
    ctx.session = ctx.session || {}
    ctx.session.tokenType = "advanced"
    await ctx.reply("Enter token name:")
    ctx.session.action = "token_name"
  })

  bot.action("my_tokens", async (ctx) => {
    const db = await getDatabase()
    const user = await db.get("SELECT id FROM users WHERE telegram_id = ?", [ctx.from.id])

    if (!user) {
      await ctx.reply("User not found")
      return
    }

    const tokens = await getMyTokens(user.id)

    if (tokens.length === 0) {
      await ctx.reply("No tokens deployed yet. Create one to get started!")
      return
    }

    let tokenList = "📊 Your Tokens:\n\n"
    tokens.forEach((t, i) => {
      tokenList += `#${i + 1} - ${t.name} (${t.symbol})\nAddress: ${t.contract_address.slice(0, 6)}...${t.contract_address.slice(-4)}\nNetwork: ${t.chain}\n\n`
    })

    await ctx.reply(tokenList)
  })

  bot.on("text", async (ctx) => {
    if (ctx.session?.action === "token_name") {
      ctx.session.tokenName = ctx.message.text
      await ctx.reply("Enter token symbol (e.g., FGC):")
      ctx.session.action = "token_symbol"
    } else if (ctx.session?.action === "token_symbol") {
      ctx.session.tokenSymbol = ctx.message.text
      await ctx.reply("Enter total supply:")
      ctx.session.action = "token_supply"
    } else if (ctx.session?.action === "token_supply") {
      ctx.session.tokenSupply = ctx.message.text

      const db = await getDatabase()
      const user = await db.get("SELECT id FROM users WHERE telegram_id = ?", [ctx.from.id])
      const wallets = await listWallets(user.id)

      if (wallets.length === 0) {
        await ctx.reply("❌ No wallets found. Create a wallet first!")
        ctx.session.action = null
        return
      }

      const walletButtons = wallets.map((w, i) => [
        { text: `${w.name} (${w.address.slice(0, 6)}...)`, callback_data: `select_wallet_${w.id}` },
      ])

      const confirmMenu = {
        reply_markup: {
          inline_keyboard: [...walletButtons, [{ text: "❌ Cancel", callback_data: "cancel_token" }]],
        },
      }

      await ctx.reply("Select wallet for deployment:", confirmMenu)
      ctx.session.action = "select_wallet"
    }
  })

  bot.action(/select_wallet_(.+)/, async (ctx) => {
    const walletId = ctx.match[1]
    const db = await getDatabase()
    const user = await db.get("SELECT id FROM users WHERE telegram_id = ?", [ctx.from.id])

    const confirmText = `
Confirm token creation:
Name: ${ctx.session.tokenName}
Symbol: ${ctx.session.tokenSymbol}
Supply: ${ctx.session.tokenSupply}
Type: ${ctx.session.tokenType === "basic" ? "Basic ERC-20" : "Advanced Token"}
    `

    const confirmMenu = {
      reply_markup: {
        inline_keyboard: [
          [{ text: "✅ Confirm", callback_data: `confirm_deploy_${walletId}` }],
          [{ text: "❌ Cancel", callback_data: "cancel_token" }],
        ],
      },
    }

    await ctx.editMessageText(confirmText, confirmMenu)
  })

  bot.action(/confirm_deploy_(.+)/, async (ctx) => {
    const walletId = ctx.match[1]
    const db = await getDatabase()
    const user = await db.get("SELECT id FROM users WHERE telegram_id = ?", [ctx.from.id])

    try {
      const tokenData = {
        name: ctx.session.tokenName,
        symbol: ctx.session.tokenSymbol,
        supply: ctx.session.tokenSupply,
        type: ctx.session.tokenType,
      }

      const result = await deployToken(user.id, walletId, tokenData, ctx.from.id.toString())

      await ctx.reply(`
✅ Token deployed successfully!
Name: ${result.name}
Symbol: ${result.symbol}
Contract: ${result.contractAddress}
TX Hash: ${result.txHash}
      `)

      ctx.session.action = null
    } catch (error) {
      await ctx.reply(`❌ Deployment failed: ${error.message}`)
    }
  })

  bot.action("cancel_token", async (ctx) => {
    ctx.session.action = null
    await ctx.reply("Token creation cancelled.")
  })
}
