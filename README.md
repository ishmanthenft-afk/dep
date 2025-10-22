# TokenForge Bot

A fully functional Telegram bot for managing encrypted crypto wallets and deploying ERC-20 tokens on Ethereum, BSC, and Base networks.

## Features

- Create, import, and manage up to 10 encrypted wallets per user
- Deploy ERC-20 tokens (Basic and Advanced templates)
- Beautiful button-based Telegram interface
- Military-grade encryption (Argon2id + AES-256-GCM)
- Full audit logging
- Support for multiple blockchain networks

## Quick Start

### Local Development

1. Clone the repository
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

3. Create \`.env\` file from \`.env.example\`:
   \`\`\`bash
   cp .env.example .env
   \`\`\`

4. Add your Telegram bot token and RPC URLs to \`.env\`

5. Run database migrations:
   \`\`\`bash
   npm run migrate
   \`\`\`

6. Start the bot:
   \`\`\`bash
   npm start
   \`\`\`

### Deploy to Railway.app

See [DEPLOYMENT_RAILWAY.md](./DEPLOYMENT_RAILWAY.md) for complete Railway deployment instructions.

**Quick Deploy:**
1. Push code to GitHub
2. Go to [railway.app](https://railway.app)
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repository
5. Add environment variables (see DEPLOYMENT_RAILWAY.md)
6. Railway auto-deploys on push

## Usage

1. Start the bot in Telegram: \`/start\`
2. Use the button menu to navigate
3. Create wallets and deploy tokens

## Security

- All private keys are encrypted with Argon2id KDF and AES-256-GCM
- Keys are never stored in plaintext
- Decryption happens only in memory
- Account lockout after 3 failed passphrase attempts
- Audit logging for all sensitive operations

## Database

- **Development**: SQLite (default)
- **Production**: PostgreSQL (Railway provides this)

## Testing

\`\`\`bash
npm test
\`\`\`

## Monitoring

The bot includes health check and metrics endpoints:

- \`GET /health\` - Health status
- \`GET /metrics\` - Performance metrics

## Architecture

\`\`\`
/src
  /bot           - Telegram bot handlers
  /db            - Database initialization and migrations
  /lib           - Core logic (encryption, wallets, tokens)
  /contracts     - Smart contract templates
  index.js       - Main entry point
\`\`\`

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| TELEGRAM_BOT_TOKEN | Telegram bot token from @BotFather | 123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11 |
| ETH_RPC_URL | Ethereum RPC endpoint | https://eth-mainnet.g.alchemy.com/v2/KEY |
| BSC_RPC_URL | BSC RPC endpoint | https://bsc-dataseed.bnbchain.org:443 |
| BASE_RPC_URL | Base RPC endpoint | https://mainnet.base.org |
| DATABASE_URL | Database connection string | postgresql://user:pass@host/db |
| PORT | Server port | 3000 |
| NODE_ENV | Environment | production |
| USE_WEBHOOK | Enable webhook mode | false |
| WEBHOOK_URL | Webhook URL for Railway | https://your-app.up.railway.app |

## Support

- [Railway Documentation](https://docs.railway.app)
- [Telegraf Documentation](https://telegraf.dev)
- [Ethers.js Documentation](https://docs.ethers.org)

## License

MIT
