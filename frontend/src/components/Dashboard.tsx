import { motion } from 'framer-motion';
import { LayoutDashboard, Sparkles, TrendingUp, PieChart as PieChartIcon, Activity } from 'lucide-react';
import { TiltCard, fadeInUp, stagger, formatTokenAmount } from './Common';
import { ethers } from 'ethers';
import { 
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, 
  ArcElement, Title, Tooltip, Filler, Legend 
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { generatePortfolioData, getProjectedEarnings } from '../data/mockPortfolio';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Title, Tooltip, Filler, Legend);

const { labels, portfolioValue, currentValue, totalPnL, pnlPercentage } = generatePortfolioData();
const earnings = getProjectedEarnings(currentValue);

interface DashboardProps {
  connected: boolean;
  gdtBalance: bigint;
  usdcBalance: bigint;
  lpBalance: bigint;
  balance: string;
  bestPool: { address: string; apy: number; name: string } | null;
}


export function Dashboard({ connected, gdtBalance, usdcBalance, lpBalance, balance, bestPool }: DashboardProps) {
  const chartTheme = { color: '#94a3b8', grid: { color: 'rgba(148, 163, 184, 0.1)' } };

  const portfolioChartData = {
    labels,
    datasets: [{
      fill: true,
      label: 'Portfolio Value ($)',
      data: portfolioValue,
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      tension: 0.4,
    }],
  };

  const cGdt = connected ? parseFloat(ethers.formatEther(gdtBalance)) * 0.1 : 500; // Mock price $0.1
  const cUsdc = connected ? parseFloat(ethers.formatUnits(usdcBalance, 6)) : 2000;
  const cLp = connected ? parseFloat(ethers.formatEther(lpBalance)) * 1.5 : 800; // Mock price $1.5
  const cEth = connected ? parseFloat(balance) * 3000 : 1500; // Mock price $3000

  const allocationData = {
    labels: ['USDC', 'ETH', 'GDT', 'LP Tokens'],
    datasets: [{
      data: [cUsdc, cEth, cGdt, cLp],
      backgroundColor: ['#10b981', '#f59e0b', '#6366f1', '#8b5cf6'],
      borderWidth: 0,
      hoverOffset: 4
    }]
  };

  return (
    <>
      {/* Portfolio */}
      <motion.section initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="glass rounded-3xl p-8 gradient-border">
        <motion.h2 variants={fadeInUp} custom={0} className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
          <LayoutDashboard size={20} className="text-primary" /> Portfolio Overview
        </motion.h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TiltCard className="p-6 bg-white dark:bg-slate-800/30 rounded-2xl border border-slate-200 dark:border-slate-700/30 hover:border-primary/30 transition-all duration-300">
            <p className="text-slate-500 dark:text-slate-400 text-sm">GDT Balance</p>
            <p className="text-3xl font-extrabold mt-2 text-slate-900 dark:text-white">{connected ? formatTokenAmount(gdtBalance) : '—'}</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Garuda Token</p>
          </TiltCard>
          <TiltCard className="p-6 bg-white dark:bg-slate-800/30 rounded-2xl border border-slate-200 dark:border-slate-700/30 hover:border-green-500/30 transition-all duration-300">
            <p className="text-slate-500 dark:text-slate-400 text-sm">USDC Balance</p>
            <p className="text-3xl font-extrabold mt-2 text-green-500 dark:text-green-400">{connected ? formatTokenAmount(usdcBalance) : '—'}</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Mock USDC</p>
          </TiltCard>
          <TiltCard className="p-6 bg-white dark:bg-slate-800/30 rounded-2xl border border-slate-200 dark:border-slate-700/30 hover:border-purple-500/30 transition-all duration-300">
            <p className="text-slate-500 dark:text-slate-400 text-sm">LP Tokens</p>
            <p className="text-3xl font-extrabold mt-2 text-purple-600 dark:text-purple-400">{connected ? formatTokenAmount(lpBalance) : '—'}</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Liquidity Provider</p>
          </TiltCard>
          <TiltCard className="p-6 bg-white dark:bg-slate-800/30 rounded-2xl border border-slate-200 dark:border-slate-700/30 hover:border-amber-500/30 transition-all duration-300">
            <p className="text-slate-500 dark:text-slate-400 text-sm">ETH Balance</p>
            <p className="text-3xl font-extrabold mt-2 text-amber-600 dark:text-amber-400">{connected ? parseFloat(balance).toFixed(4) : '—'}</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Native Token</p>
          </TiltCard>
        </div>
      </motion.section>

      {/* AI Optimizer */}
      <motion.section initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeInUp}
        className="relative overflow-hidden rounded-3xl p-8 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-pink-500/10 border border-indigo-500/20 group hover:border-indigo-400/40 transition-all duration-500">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-all duration-700" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-xl bg-indigo-500/20 animate-glow-pulse">
              <Sparkles size={20} className="text-indigo-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">AI Yield Optimizer</h3>
              <p className="text-xs text-indigo-300/70">On-chain scoring • Live</p>
            </div>
          </div>
          {bestPool ? (
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
              Best pool: <span className="text-slate-900 dark:text-white font-semibold">{bestPool.name}</span> with
              APY <span className="text-green-500 font-bold">{bestPool.apy}%</span>
            </p>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-3">Connect wallet to see AI suggestions.</p>
          )}
        </div>
      </motion.section>

      {/* Advanced Portfolio Insights */}
      <motion.section initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="mt-8 space-y-6">
        <motion.h2 variants={fadeInUp} className="text-xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
          <Activity size={20} className="text-emerald-500" /> Advanced Portfolio Insights
        </motion.h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Performance Chart */}
          <motion.div variants={fadeInUp} className="lg:col-span-2 glass rounded-3xl p-6 border-slate-200 dark:border-slate-800/50">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-sm font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                  <TrendingUp size={16} className="text-emerald-500" /> Portfolio Performance (30D)
                </h3>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-extrabold text-slate-900 dark:text-white">${currentValue.toFixed(2)}</span>
                  <span className={`text-sm font-bold ${totalPnL >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {totalPnL >= 0 ? '+' : ''}{totalPnL.toFixed(2)} ({pnlPercentage.toFixed(2)}%)
                  </span>
                </div>
              </div>
            </div>
            <div className="h-64">
              <Line 
                data={portfolioChartData} 
                options={{ 
                  responsive: true, maintainAspectRatio: false, 
                  plugins: { legend: { display: false } },
                  scales: { 
                    x: { grid: { display: false }, ticks: { color: chartTheme.color } },
                    y: { grid: chartTheme.grid, ticks: { color: chartTheme.color } } 
                  }
                }} 
              />
            </div>
          </motion.div>

          {/* Allocation & Yield */}
          <motion.div variants={fadeInUp} className="flex flex-col gap-6">
            <div className="glass rounded-3xl p-6 border-slate-200 dark:border-slate-800/50 flex-1">
              <h3 className="text-sm font-bold mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
                <PieChartIcon size={16} className="text-amber-500" /> Asset Allocation
              </h3>
              <div className="h-40 flex items-center justify-center">
                <Doughnut 
                  data={allocationData} 
                  options={{ 
                    responsive: true, maintainAspectRatio: false,
                    cutout: '75%',
                    plugins: { legend: { position: 'right', labels: { color: chartTheme.color, usePointStyle: true, boxWidth: 6 } } }
                  }} 
                />
              </div>
            </div>

            <div className="glass rounded-3xl p-6 border-slate-200 dark:border-slate-800/50 relative overflow-hidden group">
              <div className="absolute -right-10 -bottom-10 w-32 h-32 bg-green-500/10 rounded-full blur-2xl group-hover:bg-green-500/20 transition-all" />
              <h3 className="text-sm font-bold mb-4 flex items-center gap-2 text-slate-900 dark:text-white relative z-10">
                <Sparkles size={16} className="text-green-500" /> Projected Earnings
              </h3>
              <div className="space-y-3 relative z-10">
                <div className="flex justify-between items-end border-b border-slate-200 dark:border-slate-700/50 pb-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Est. Yearly Yield</span>
                  <span className="font-bold text-green-500">+${earnings.yearly.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-end border-b border-slate-200 dark:border-slate-700/50 pb-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Est. Monthly</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">${earnings.monthly.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Average APY</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500">{earnings.avgApy.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>
    </>
  );
}
