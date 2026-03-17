import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Activity, PieChart, Info } from 'lucide-react';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement,
  Title, 
  Tooltip, 
  Filler, 
  Legend 
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { fadeInUp, stagger, TiltCard } from './Common';
import { generateAnalyticsData, marketStats } from '../data/mockAnalytics';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Filler,
  Legend
);

const { labels, tvl, volume, aprGDT, aprETH } = generateAnalyticsData();

export function Analytics() {
  const chartTheme = {
    color: '#94a3b8',
    grid: {
      color: 'rgba(148, 163, 184, 0.1)',
    }
  };

  const tvlData = {
    labels,
    datasets: [
      {
        fill: true,
        label: 'TVL ($)',
        data: tvl,
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const volumeData = {
    labels,
    datasets: [
      {
        label: '24h Volume ($)',
        data: volume,
        backgroundColor: 'rgba(16, 185, 129, 0.6)',
        borderRadius: 4,
      },
    ],
  };

  const aprData = {
    labels,
    datasets: [
      {
        label: 'GDT/USDC APR (%)',
        data: aprGDT,
        borderColor: '#f59e0b',
        backgroundColor: '#f59e0b',
        tension: 0.3,
      },
      {
        label: 'ETH/USDC APR (%)',
        data: aprETH,
        borderColor: '#8b5cf6',
        backgroundColor: '#8b5cf6',
        tension: 0.3,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
      },
    },
    scales: {
      y: {
        ticks: { color: chartTheme.color, font: { size: 10 } },
        grid: chartTheme.grid,
      },
      x: {
        ticks: { color: chartTheme.color, font: { size: 10 } },
        grid: { display: false },
      },
    },
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
      <header className="flex flex-col gap-2 mb-2">
        <h2 className="text-2xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
          <BarChart3 className="text-primary" /> Market Analytics
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Real-time protocol metrics and historical trends.</p>
      </header>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <TiltCard className="p-5 glass border-slate-200 dark:border-slate-800/50">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">Total Value Locked</p>
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">${(marketStats.totalValueLocked / 1e6).toFixed(2)}M</h3>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-500/10 text-green-500 font-bold">+12.5%</span>
          </div>
        </TiltCard>
        <TiltCard className="p-5 glass border-slate-200 dark:border-slate-800/50">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">24h Volume</p>
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">${(marketStats.volume24h / 1e3).toFixed(1)}K</h3>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-500/10 text-green-500 font-bold">+5.2%</span>
          </div>
        </TiltCard>
        <TiltCard className="p-5 glass border-slate-200 dark:border-slate-800/50">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">Total Swaps</p>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">{marketStats.totalSwaps.toLocaleString()}</h3>
        </TiltCard>
        <TiltCard className="p-5 glass border-slate-200 dark:border-slate-800/50">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">Active Users</p>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">{marketStats.activeUsers}</h3>
        </TiltCard>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 gap-6">
        <section className="glass rounded-3xl p-6 border-slate-200 dark:border-slate-800/50">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold flex items-center gap-2 text-slate-900 dark:text-white">
              <TrendingUp size={16} className="text-indigo-500" /> TVL Growth (30D)
            </h3>
            <div className="text-xs text-slate-400">Values in USD</div>
          </div>
          <div className="h-64">
            <Line data={tvlData} options={options} />
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="glass rounded-3xl p-6 border-slate-200 dark:border-slate-800/50">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                <Activity size={16} className="text-emerald-500" /> Volume Trends
              </h3>
            </div>
            <div className="h-64">
              <Bar data={volumeData} options={options} />
            </div>
          </section>

          <section className="glass rounded-3xl p-6 border-slate-200 dark:border-slate-800/50">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                <PieChart size={16} className="text-amber-500" /> APR Performance
              </h3>
              <div className="flex gap-3">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                  <div className="w-2 h-2 rounded-full bg-amber-500" /> GDT
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                  <div className="w-2 h-2 rounded-full bg-purple-500" /> ETH
                </div>
              </div>
            </div>
            <div className="h-64">
              <Line data={aprData} options={options} />
            </div>
          </section>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 flex gap-3 items-start">
        <Info size={16} className="text-primary mt-0.5" />
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Analytics data is updated every 30 minutes. APR values are based on 7-day trailing averages and include trading fees + farming rewards.
        </p>
      </div>
    </motion.div>
  );
}
