import express from "express";
import dotenv from "dotenv";
import TelegramBot from "node-telegram-bot-api";
import { fetchTrades, fetchPositions } from "./src/api/polymarket.js";
import { analyzeWallet } from "./src/services/traderAnalyzer.js";  // Updated name

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// ---------- EXPRESS ----------
app.get("/", (req, res) => {
  res.send("✅ Polymarket Tracker Bot is running");
});

app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});

// ---------- TELEGRAM BOT ----------
const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  throw new Error("TELEGRAM_BOT_TOKEN is not defined");
}

const bot = new TelegramBot(token, { polling: true });

// /start command (unchanged)
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;

  bot.sendMessage(
    chatId,
    `👋 Welcome to Polymarket Tracker Bot!

Commands:
/track <wallet_address>

Example:
/track 0x1234...abcd`
  );
});

// /track command (updated to fetch positions and use new analyzer)
bot.onText(/\/track (0x[a-fA-F0-9]{40})/, async (msg, match) => {
  const chatId = msg.chat.id;
  const wallet = match[1];

  console.log("📥 /track wallet:", wallet);

  try {
    const trades = await fetchTrades({ trader: wallet, limit: 100 });
    const positions = await fetchPositions({ user: wallet, limit: 100 });

    if ((!Array.isArray(trades) || trades.length === 0) && (!Array.isArray(positions) || positions.length === 0)) {
      return bot.sendMessage(chatId, "❌ No data found for this wallet.");
    }

    const stats = analyzeWallet(trades, positions);

    // Build the message with stats
    let message = `📊 *Polymarket Trader Stats*

👛 Wallet:
${wallet}

📈 Trades: ${stats.trades}
💰 Volume: $${Number(stats.totalVolume).toLocaleString()}
🟢 Buys: ${stats.buyCount}
🔴 Sells: ${stats.sellCount}
🔮 Predictions: ${stats.predictions}
💼 Positions Value: $${Number(stats.positionsValue).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
📉 Profit/Loss (Unrealized): $${Number(stats.unrealizedPnl).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;

if (stats.positions.length > 0) {
  message += `\n\n📌 *Active Positions (Top ${Math.min(6, stats.positions.length)} by Value)*\n`;
  stats.positions.slice(0, 6).forEach(p => {
    const avgCents = Math.round(p.avgPrice * 100);
    const curCents = Math.round(p.curPrice * 100);
    const valueFormatted = Number(p.currentValue).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2});
    
    message += `- *${p.title}*: ${p.outcome}\n  ${Number(p.size).toLocaleString(undefined, {maximumFractionDigits: 1})} shares at ${avgCents}¢ (avg)\n  Current: ${curCents}¢\n  Value: $${valueFormatted}\n\n`;
  });
}

bot.sendMessage(chatId, message, { parse_mode: "Markdown" });
  } catch (err) {
    console.error("🔥 /track error:", err.message);
    bot.sendMessage(chatId, "⚠️ Error fetching trader data.");
  }
});