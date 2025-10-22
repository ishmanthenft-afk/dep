import { startHandler } from "./start.js"
import { walletHandler } from "./wallet.js"
import { tokenHandler } from "./token.js"
import { settingsHandler } from "./settings.js"

export function setupBotHandlers(bot) {
  startHandler(bot)
  walletHandler(bot)
  tokenHandler(bot)
  settingsHandler(bot)
}
