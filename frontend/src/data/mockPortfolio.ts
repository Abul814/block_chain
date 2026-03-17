export const generatePortfolioData = () => {
  const days = 30;
  const labels = Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  });

  // Base portfolio value starting around $5000, growing over time with some variance
  const portfolioValue = Array.from({ length: days }, (_, i) => 
    5000 + (i * 150) + (Math.sin(i * 0.4) * 300) + (Math.random() * 200)
  );

  return { 
    labels, 
    portfolioValue,
    currentValue: portfolioValue[portfolioValue.length - 1],
    totalPnL: portfolioValue[portfolioValue.length - 1] - portfolioValue[0],
    pnlPercentage: ((portfolioValue[portfolioValue.length - 1] - portfolioValue[0]) / portfolioValue[0]) * 100
  };
};

export const getProjectedEarnings = (totalValue: number) => {
  // Mock average portfolio APY: ~18%
  const avgApy = 18.5;
  const yearly = (totalValue * avgApy) / 100;
  return {
    yearly,
    monthly: yearly / 12,
    daily: yearly / 365,
    avgApy
  };
};
