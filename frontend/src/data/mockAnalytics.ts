export const generateAnalyticsData = () => {
  const days = 30;
  const labels = Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  });

  const tvl = Array.from({ length: days }, (_, i) => 
    1200000 + Math.sin(i * 0.5) * 200000 + i * 50000 + Math.random() * 50000
  );

  const volume = Array.from({ length: days }, () => 
    200000 + Math.random() * 600000
  );

  const aprGDT = Array.from({ length: days }, (_, i) => 
    45 + Math.cos(i * 0.3) * 5 + Math.random() * 2
  );

  const aprETH = Array.from({ length: days }, (_, i) => 
    12 + Math.sin(i * 0.2) * 2 + Math.random() * 1
  );

  return { labels, tvl, volume, aprGDT, aprETH };
};

export const marketStats = {
  totalValueLocked: 2845920,
  volume24h: 425600,
  totalSwaps: 12450,
  activeUsers: 840
};
