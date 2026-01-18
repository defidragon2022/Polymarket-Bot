export function buildLeaderboard(trades, top = 10) {
  const map = {};

  trades.forEach(trade => {
    const wallet = trade.trader;
    const size = Number(trade.size);

    if (!map[wallet]) map[wallet] = 0;
    map[wallet] += size;
  });

  return Object.entries(map)
    .map(([wallet, volume]) => ({ wallet, volume }))
    .sort((a, b) => b.volume - a.volume)
    .slice(0, top);
}
