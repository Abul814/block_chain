import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Droplets, Zap } from 'lucide-react';
import { fadeInUp, stagger, formatTokenAmount } from './Common';

interface StatsBarProps {
  connected: boolean;
  reserveA: bigint;
  reserveB: bigint;
  lpBalance: bigint;
  earnedRewards: bigint;
}

export function StatsBar({ connected, reserveA, reserveB, lpBalance, earnedRewards }: StatsBarProps) {
  const globalStats = [
    { label: 'AMM Reserve A (GDT)', value: formatTokenAmount(reserveA, 18, 0), icon: BarChart3, color: 'text-blue-500 dark:text-blue-400' },
    { label: 'AMM Reserve B (USDC)', value: formatTokenAmount(reserveB, 18, 0), icon: TrendingUp, color: 'text-green-500 dark:text-green-400' },
    { label: 'Your LP Tokens', value: connected ? formatTokenAmount(lpBalance, 18, 2) : '—', icon: Droplets, color: 'text-cyan-500 dark:text-cyan-400' },
    { label: 'Earned GDT Yield', value: connected ? formatTokenAmount(earnedRewards, 18, 2) : '—', icon: Zap, color: 'text-amber-500 dark:text-amber-400' },
  ];

  return (
    <motion.section initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.3 }} variants={stagger}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="glass rounded-3xl p-6 grid grid-cols-2 lg:grid-cols-4 gap-6 border border-slate-200/50 dark:border-slate-700/30">
        {globalStats.map((stat, i) => (
          <motion.div key={stat.label} variants={fadeInUp} custom={i} className="text-center group">
            <stat.icon className={`${stat.color} mx-auto mb-2 transition-transform group-hover:scale-110`} size={24} />
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{stat.value}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}
