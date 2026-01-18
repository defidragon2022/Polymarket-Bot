export function analyzeWallet(trades, positions) {
  let totalVolume = 0;
  let buyCount = 0;
  let sellCount = 0;

  trades.forEach(t => {
    const size = Number(t.size);
    totalVolume += size;

    if (t.side === "BUY") buyCount++;
    if (t.side === "SELL") sellCount++;
  });

  const uniqueMarkets = new Set(trades.map(t => t.conditionId)).size;

  // Filter active positions only
  const activePositions = positions.filter(p => 
    Number(p.currentValue) > 0 && 
    Number(p.curPrice) > 0 &&
    !p.redeemable  // adjust this condition if needed based on real data
  );

  let positionsValue = 0;
  let unrealizedPnl = 0;

  activePositions.forEach(p => {
    positionsValue += Number(p.currentValue);
    unrealizedPnl += Number(p.cashPnl);
  });

  const sortedActive = activePositions.sort((a, b) => Number(b.currentValue) - Number(a.currentValue));

  return {
    trades: trades.length,
    totalVolume: totalVolume.toFixed(2),
    buyCount,
    sellCount,
    predictions: uniqueMarkets,
    positionsValue: positionsValue.toFixed(2),
    unrealizedPnl: unrealizedPnl.toFixed(2),
    positions: sortedActive
  };
}