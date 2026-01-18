import { fetchTrades } from "../api/polymarket.js";

const lastSeenTrade = {};

export async function watchWallet(wallet, onTrade) {
  const trades = await fetchTrades({ trader: wallet, limit: 1 });

  if (!trades.length) return;

  const trade = trades[0];

  if (lastSeenTrade[wallet] !== trade.id) {
    lastSeenTrade[wallet] = trade.id;
    onTrade(trade);
  }
}
