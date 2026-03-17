import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Repeat, ArrowDownUp, Loader2 } from 'lucide-react';
import { fadeInUp, formatTokenAmount } from './Common';
import { ethers } from 'ethers';
import { ToastType } from './Common';

interface SwapProps {
  connected: boolean;
  reserveA: bigint;
  reserveB: bigint;
  gdtBalance: bigint;
  usdcBalance: bigint;
  garudaAMM: any;
  garudaToken: any;
  mockUSDC: any;
  fetchData: () => Promise<void>;
  showToast: (message: string, type?: ToastType) => void;
  connect: () => void;
}

export function Swap({
  connected, reserveA, reserveB, gdtBalance, usdcBalance,
  garudaAMM, garudaToken, mockUSDC, fetchData, showToast, connect
}: SwapProps) {
  const [swapInput, setSwapInput] = useState('');
  const [swapOutput, setSwapOutput] = useState('');
  const [swapDirection, setSwapDirection] = useState<'gdtToUsdc' | 'usdcToGdt'>('gdtToUsdc');
  const [isSwapping, setIsSwapping] = useState(false);

  useEffect(() => {
    if (!swapInput || !reserveA || !reserveB || parseFloat(swapInput) <= 0) {
      setSwapOutput('');
      return;
    }
    try {
      const amtIn = ethers.parseUnits(swapInput, 18);
      const [rIn, rOut] = swapDirection === 'gdtToUsdc' ? [reserveA, reserveB] : [reserveB, reserveA];
      const amtInWithFee = (amtIn * 997n) / 1000n;
      const amtOut = (amtInWithFee * rOut) / (rIn + amtInWithFee);
      setSwapOutput(formatTokenAmount(amtOut));
    } catch { setSwapOutput(''); }
  }, [swapInput, swapDirection, reserveA, reserveB]);

  const handleSwap = async () => {
    if (!garudaAMM || !garudaToken || !mockUSDC || !swapInput) return;
    setIsSwapping(true);
    try {
      const amount = ethers.parseUnits(swapInput, 18);
      const tokenIn = swapDirection === 'gdtToUsdc' ? garudaToken : mockUSDC;
      const tokenAddr = await tokenIn.getAddress();

      const tx1 = await tokenIn.approve(await garudaAMM.getAddress(), amount);
      await tx1.wait();

      const tx2 = await garudaAMM.swap(tokenAddr, amount);
      await tx2.wait();

      showToast(`Swapped ${swapInput} ${swapDirection === 'gdtToUsdc' ? 'GDT' : 'USDC'} successfully!`, 'success');
      setSwapInput('');
      setSwapOutput('');
      fetchData();
    } catch (err: any) {
      showToast(err?.reason || err?.message || 'Swap failed', 'error');
    } finally { setIsSwapping(false); }
  };

  const fromToken = swapDirection === 'gdtToUsdc' ? 'GDT' : 'USDC';
  const toToken = swapDirection === 'gdtToUsdc' ? 'USDC' : 'GDT';
  const fromBalance = swapDirection === 'gdtToUsdc' ? gdtBalance : usdcBalance;

  return (
    <motion.section initial="hidden" animate="visible" variants={fadeInUp} className="glass rounded-3xl p-8 gradient-border max-w-lg mx-auto">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
        <Repeat size={20} className="text-primary" /> Token Swap
      </h2>
      <div className="space-y-3">
        <div className="bg-slate-100/40 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/30 focus-within:border-primary/40 transition-colors">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">From</span>
            <span className="text-xs text-slate-400 dark:text-slate-500">Balance: {connected ? formatTokenAmount(fromBalance) : '0.00'}</span>
          </div>
          <div className="flex items-center gap-3">
            <input type="text" value={swapInput} onChange={(e) => setSwapInput(e.target.value)} placeholder="0.00"
              className="bg-transparent text-2xl font-bold text-slate-900 dark:text-white w-full outline-none placeholder:text-slate-500" />
            <div className="bg-slate-200 dark:bg-slate-700/60 px-3 py-1.5 rounded-xl text-sm font-semibold whitespace-nowrap text-slate-900 dark:text-white">{fromToken}</div>
          </div>
        </div>

        <div className="flex justify-center">
          <button onClick={() => { setSwapDirection(d => d === 'gdtToUsdc' ? 'usdcToGdt' : 'gdtToUsdc'); setSwapInput(''); }}
            className="p-2 bg-white dark:bg-slate-800 hover:bg-primary/20 rounded-xl border border-slate-200 dark:border-slate-700/50 hover:border-primary/40 transition-all duration-300 hover:rotate-180 group">
            <ArrowDownUp size={16} className="text-slate-500 dark:text-slate-400 group-hover:text-primary transition-colors" />
          </button>
        </div>

        <div className="bg-slate-100/40 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/30">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">To (estimated)</span>
            <span className="text-xs text-slate-400 dark:text-slate-500">0.3% fee</span>
          </div>
          <div className="flex items-center gap-3">
            <input type="text" value={swapOutput} placeholder="0.00" readOnly
              className="bg-transparent text-2xl font-bold text-slate-900 dark:text-white w-full outline-none placeholder:text-slate-500" />
            <div className="bg-slate-200 dark:bg-slate-700/60 px-3 py-1.5 rounded-xl text-sm font-semibold whitespace-nowrap text-slate-900 dark:text-white">{toToken}</div>
          </div>
        </div>

        {connected ? (
          <button onClick={handleSwap} disabled={isSwapping || !swapInput || !swapOutput}
            className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white py-3.5 rounded-2xl text-sm font-bold transition-all duration-300 shadow-lg shadow-primary/20 mt-2 disabled:opacity-50">
            {isSwapping ? <><Loader2 size={16} className="animate-spin inline mr-2" />Swapping…</> : `Swap ${fromToken} → ${toToken}`}
          </button>
        ) : (
          <button onClick={connect}
            className="w-full bg-gradient-to-r from-primary to-secondary text-white py-3.5 rounded-2xl text-sm font-bold mt-2">
            Connect Wallet to Swap
          </button>
        )}
      </div>
    </motion.section>
  );
}
