# 🚀 Deploy TokenForge Bot to Railway.app

## Step 1: Prepare Your Code

1. **Push to GitHub**
   - Create a new GitHub repository
   - Push the TokenForge Bot code to GitHub
   \`\`\`bash
   git init
   git add .
   git commit -m "Initial TokenForge Bot commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/tokenforge-bot.git
   git push -u origin main
   \`\`\`

## Step 2: Create Railway Project

1. Go to [railway.app](https://railway.app)
2. Sign up or log in with GitHub
3. Click **"New Project"**
4. Select **"Deploy from GitHub repo"**
5. Authorize Railway to access your GitHub account
6. Select the `tokenforge-bot` repository
7. Click **"Deploy"**

Railway will automatically:
- Detect Node.js project
- Install dependencies (`npm install`)
- Run migrations (`npm run migrate`)
- Start the bot (`npm start`)

## Step 3: Configure Environment Variables

1. In Railway dashboard, go to your project
2. Click the **"Variables"** tab
3. Add these environment variables:

\`\`\`
TELEGRAM_BOT_TOKEN=YOUR_BOT_TOKEN_HERE
ETH_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY
BSC_RPC_URL=https://bsc-dataseed.bnbchain.org:443
BASE_RPC_URL=https://mainnet.base.org
DATABASE_URL=postgresql://user:password@localhost:5432/tokenforge
NODE_ENV=production
\`\`\`

### Getting Your Telegram Bot Token:
1. Open Telegram and search for **@BotFather**
2. Send `/newbot`
3. Follow the prompts to create your bot
4. Copy the token and paste it in Railway variables

### Getting RPC URLs (Free):
- **Ethereum**: [Alchemy](https://www.alchemy.com/) (free tier)
- **BSC**: Use public endpoint: `https://bsc-dataseed.bnbchain.org:443`
- **Base**: Use public endpoint: `https://mainnet.base.org`

## Step 4: Set Up Database

Railway provides PostgreSQL integration:

1. In your Railway project, click **"+ New"**
2. Select **"Database"** → **"PostgreSQL"**
3. Railway will automatically add `DATABASE_URL` to your variables
4. The bot will auto-migrate on first run

## Step 5: Monitor Your Bot

1. Go to **"Deployments"** tab to see logs
2. Click the latest deployment to view real-time logs
3. Look for: `✅ TokenForge Bot is running`

## Step 6: Test Your Bot

1. Open Telegram
2. Search for your bot (the name you gave @BotFather)
3. Send `/start`
4. You should see the main menu with buttons

## Troubleshooting

### Bot not responding
- Check `TELEGRAM_BOT_TOKEN` is correct
- View deployment logs in Railway dashboard
- Ensure bot is running (green status in Railway)

### Database errors
- Verify `DATABASE_URL` is set correctly
- Check PostgreSQL is running in Railway
- View logs for migration errors

### Wallet/Token creation fails
- Verify RPC URLs are correct and accessible
- Check you have sufficient gas in test wallets
- View logs for detailed error messages

## Updating Your Bot

1. Make changes locally
2. Commit and push to GitHub:
   \`\`\`bash
   git add .
   git commit -m "Update bot features"
   git push
   \`\`\`
3. Railway automatically redeploys on push

## Scaling & Performance

- **Free tier**: Suitable for testing and small user bases
- **Paid tier**: For production with more resources
- **Database**: PostgreSQL auto-scales with Railway

## Support

- Railway docs: https://docs.railway.app
- Telegraf docs: https://telegraf.dev
- Ethers.js docs: https://docs.ethers.org

---

**Your TokenForge Bot is now live on Railway! 🎉**
\`\`\`

```js file="" isHidden
