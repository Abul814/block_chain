import { useState } from 'react';
import { motion } from 'framer-motion';
import { FlaskConical, Loader2 } from 'lucide-react';
import { fadeInUp, stagger, formatTokenAmount } from './Common';
import { ethers } from 'ethers';

interface EarnProps {
  connected: boolean;
  earnedRewards: bigint;
  userStaked: bigint;
  lpBalance: bigint;
  garudaFarming: any;
  garudaAMM: any;
  fetchData: () => Promise<void>;
  showToast: (message: string, type?: any) => void;
}

export function Earn({
  connected, earnedRewards, userStaked, lpBalance,
  garudaFarming, garudaAMM, fetchData, showToast
}: EarnProps) {
  const [stakeAmount, setStakeAmount] = useState('');
  const [isFarming, setIsFarming] = useState(false);

  const handleStake = async () => {
    if (!garudaFarming || !garudaAMM || !stakeAmount) return;
    setIsFarming(true);
    try {
      const amount = ethers.parseUnits(stakeAmount, 18);
      showToast('Approving LP Tokens...', 'info');
      const tx1 = await garudaAMM.approve(await garudaFarming.getAddress(), amount);
      await tx1.wait();

      showToast('Staking in farm...', 'info');
      const tx2 = await garudaFarming.stake(amount);
      await tx2.wait();

      showToast(`Staked ${stakeAmount} LP tokens successfully!`, 'success');
      setStakeAmount('');
      fetchData();
    } catch (err: any) { showToast(err?.reason || 'Stake failed', 'error'); }
    finally { setIsFarming(false); }
  };

  const handleClaimRewards = async () => {
    if (!garudaFarming || earnedRewards === 0n) return;
    setIsFarming(true);
    try {
      const tx = await garudaFarming.getReward();
      await tx.wait();
      showToast('Rewards claimed!', 'success');
      fetchData();
    } catch (err: any) { showToast(err?.reason || 'Claim failed', 'error'); }
    finally { setIsFarming(false); }
  };

  return (
    <motion.section initial="hidden" animate="visible" variants={stagger} className="glass rounded-3xl p-8 gradient-border">
      <motion.h2 variants={fadeInUp} custom={0} className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
        <FlaskConical size={20} className="text-primary" /> Yield Farming
      </motion.h2>

      {!connected ? (
        <p className="text-slate-500 dark:text-slate-400 text-sm">Connect your wallet to start farming.</p>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-white dark:bg-slate-800/30 rounded-2xl border border-slate-200 dark:border-slate-700/30">
              <p className="text-xs text-slate-500 dark:text-slate-400">Staked LP</p>
              <p className="text-2xl font-bold mt-1 text-slate-900 dark:text-white">{formatTokenAmount(userStaked)}</p>
            </div>
            <div className="p-4 bg-white dark:bg-slate-800/30 rounded-2xl border border-slate-200 dark:border-slate-700/30">
              <p className="text-xs text-slate-500 dark:text-slate-400">Pending Rewards</p>
              <p className="text-2xl font-bold mt-1 text-green-600 dark:text-green-400">{formatTokenAmount(earnedRewards)} <span className="text-sm">GDT</span></p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800/30 rounded-2xl p-5 border border-slate-200 dark:border-slate-700/30">
            <div className="flex justify-between items-center mb-3">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Stake LP Tokens</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Available: {formatTokenAmount(lpBalance)} LP</p>
            </div>
            <div className="flex gap-3">
              <input type="text" value={stakeAmount} onChange={(e) => setStakeAmount(e.target.value)} placeholder="Amount to Stake"
                className="flex-1 bg-slate-100 dark:bg-slate-900/60 rounded-xl px-4 py-2.5 text-sm outline-none border border-slate-200 dark:border-slate-700/30 focus:border-primary/40 transition-colors text-slate-900 dark:text-white" />
              <button onClick={handleStake} disabled={isFarming || !stakeAmount}
                className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50">
                {isFarming ? <Loader2 size={16} className="animate-spin" /> : 'Stake'}
              </button>
            </div>
          </div>

          {earnedRewards > 0n && (
            <button onClick={handleClaimRewards} disabled={isFarming}
              className="w-full bg-gradient-to-r from-green-500/20 to-emerald-500/20 hover:from-green-500/30 hover:to-emerald-500/30 text-green-500 dark:text-green-400 border border-green-500/30 py-3.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50">
              {isFarming ? <Loader2 size={16} className="animate-spin inline mr-2" /> : null}
              🎁 Claim {formatTokenAmount(earnedRewards)} GDT Rewards
            </button>
          )}
        </div>
      )}
    </motion.section>
  );
}
