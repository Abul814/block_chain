import { motion } from 'framer-motion';
import { Gift, Medal, CheckCircle2, Loader2 } from 'lucide-react';
import { fadeInUp, TiltCard } from './Common';

interface RewardsProps {
  connected: boolean;
  hasClaimedNFT: boolean;
  isMinting: boolean;
  handleMintNFT: () => Promise<void>;
  connect: () => void;
}

export function Rewards({ connected, hasClaimedNFT, isMinting, handleMintNFT, connect }: RewardsProps) {
  return (
    <motion.section initial="hidden" animate="visible" variants={fadeInUp} className="glass rounded-3xl p-8 gradient-border max-w-lg mx-auto text-center">
      <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-rose-500 rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-glow-secondary">
        <Gift size={32} className="text-white" />
      </div>
      <h2 className="text-2xl font-bold mb-2 text-slate-900 dark:text-white">Exclusive NFT Rewards</h2>
      <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 leading-relaxed">
        Active participants in the GarudaDeFi ecosystem are eligible to claim a limited Early Adopter NFT badge.
      </p>

      {!connected ? (
        <button onClick={connect} className="w-full bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700/50 text-slate-800 dark:text-white py-3.5 rounded-2xl text-sm font-bold transition-all shadow-sm">
          Connect Wallet to Check Eligibility
        </button>
      ) : hasClaimedNFT ? (
        <TiltCard className="max-w-xs mx-auto p-6 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-3xl border border-indigo-500/30 shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-mesh opacity-30" />
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-24 h-24 mb-4 rounded-full bg-gradient-to-tr from-yellow-400 to-amber-600 p-1 group-hover:rotate-12 transition-transform duration-500">
              <div className="w-full h-full bg-white dark:bg-surface-950 rounded-full flex items-center justify-center border-2 border-white dark:border-surface-950">
                <Medal size={40} className="text-amber-500 dark:text-amber-400" />
              </div>
            </div>
            <h3 className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-yellow-600 dark:from-amber-200 dark:to-yellow-500 text-slate-900 dark:text-white">
              Early Adopter Badge
            </h3>
            <p className="text-xs text-indigo-600 dark:text-indigo-300 mt-2 font-mono">Token ID #--</p>
            <div className="mt-4 px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-1.5">
              <CheckCircle2 size={14} /> Claimed
            </div>
          </div>
        </TiltCard>
      ) : (
        <button onClick={handleMintNFT} disabled={isMinting}
          className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white py-4 rounded-2xl text-sm font-bold transition-all shadow-glow-secondary disabled:opacity-50">
          {isMinting ? <><Loader2 size={18} className="animate-spin inline mr-2" />Minting NFT...</> : 'Claim Free NFT Now'}
        </button>
      )}
    </motion.section>
  );
}
