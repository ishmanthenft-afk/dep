export function settingsHandler(bot) {
  bot.action("settings", async (ctx) => {
    const settingsMenu = {
      reply_markup: {
        inline_keyboard: [
          [{ text: "🔐 Change Passphrase", callback_data: "change_passphrase" }],
          [{ text: "📋 Account Info", callback_data: "account_info" }],
          [{ text: "◀️ Back", callback_data: "back_main" }],
        ],
      },
    }
    await ctx.editMessageText("⚙️ Settings", settingsMenu)
  })

  bot.action("account_info", async (ctx) => {
    await ctx.reply(`
📋 Account Information
User ID: ${ctx.from.id}
Username: ${ctx.from.username || "N/A"}
First Name: ${ctx.from.first_name}
    `)
  })

  bot.action("change_passphrase", async (ctx) => {
    await ctx.reply("Feature coming soon!")
  })
}
