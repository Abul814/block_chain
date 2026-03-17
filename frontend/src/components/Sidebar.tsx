import { motion } from 'framer-motion';
import { Shield, Zap, Wallet, ExternalLink } from 'lucide-react';
import { TiltCard, shortenAddress } from './Common';

interface SidebarProps {
  connected: boolean;
  address: string | null;
  balance: string;
  chainId: number | null;
}

export function Sidebar({ connected, address, balance, chainId }: SidebarProps) {
  return (
    <aside className="space-y-8">
      <TiltCard className="glass rounded-3xl p-6 border border-slate-200 dark:border-slate-700/30">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
          <Shield size={18} className="text-emerald-500 dark:text-emerald-400" /> Risk Meter
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Low</span><span>Medium</span><span>High</span>
          </div>
          <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden flex">
            <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 w-[60%] transition-all duration-1000" />
            <div className="h-full bg-gradient-to-r from-yellow-400 to-amber-500 w-[30%] transition-all duration-1000" />
            <div className="h-full bg-gradient-to-r from-red-400 to-red-500 w-[10%] transition-all duration-1000" />
          </div>
          <div className="flex items-center gap-2 mt-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
            <p className="text-sm text-slate-600 dark:text-slate-300">Risk: <span className="text-emerald-500 dark:text-emerald-400 font-bold">LOW</span></p>
          </div>
        </div>
      </TiltCard>

      <TiltCard className="glass rounded-3xl p-6 border border-slate-200 dark:border-slate-700/30">
        <h3 className="text-lg font-bold mb-3 flex items-center gap-2 text-slate-900 dark:text-white">
          <Zap size={18} className="text-amber-500 dark:text-amber-400" /> Gas Optimizer
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">We batch transactions to save up to 42% on gas fees.</p>
        <div className="grid grid-cols-3 gap-2">
          {[
            { speed: 'Slow', gwei: '28', time: '~5min', active: false },
            { speed: 'Standard', gwei: '35', time: '~2min', active: true },
            { speed: 'Fast', gwei: '52', time: '~30s', active: false },
          ].map((g) => (
            <button key={g.speed}
              className={`p-3 rounded-xl text-center transition-all duration-300 ${
                g.active ? 'bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400'
                  : 'bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/30 text-slate-500 dark:text-slate-400 hover:border-slate-400 dark:hover:border-slate-600/50'
              }`}>
              <p className="text-[10px] font-semibold uppercase">{g.speed}</p>
              <p className="text-lg font-bold mt-0.5">{g.gwei}</p>
              <p className="text-[10px] opacity-60">{g.time}</p>
            </button>
          ))}
        </div>
      </TiltCard>

      {connected && address && (
        <TiltCard className="glass rounded-3xl p-6 border border-slate-200 dark:border-slate-700/30">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
            <Wallet size={18} className="text-primary" /> Wallet
          </h3>
          <div className="space-y-2 text-sm text-slate-900 dark:text-white">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Address</span>
              <span className="font-mono text-xs">{shortenAddress(address)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Network</span>
              <span>{chainId === 31337 ? 'Hardhat' : chainId === 1337 ? 'Ganache' : `Chain ${chainId}`}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">ETH</span>
              <span>{parseFloat(balance).toFixed(4)}</span>
            </div>
          </div>
        </TiltCard>
      )}
    </aside>
  );
}
