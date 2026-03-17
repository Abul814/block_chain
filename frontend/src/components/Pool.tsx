import { useState } from 'react';
import { motion } from 'framer-motion';
import { Droplets, LayoutDashboard, Loader2 } from 'lucide-react';
import { fadeInUp, formatTokenAmount } from './Common';
import { ethers } from 'ethers';
import { ToastType } from './Common';

interface PoolProps {
  connected: boolean;
  gdtBalance: bigint;
  usdcBalance: bigint;
  garudaAMM: any;
  garudaToken: any;
  mockUSDC: any;
  fetchData: () => Promise<void>;
  showToast: (message: string, type?: ToastType) => void;
  connect: () => void;
}

export function Pool({
  connected, gdtBalance, usdcBalance, garudaAMM, garudaToken, mockUSDC,
  fetchData, showToast, connect
}: PoolProps) {
  const [addGdtAmount, setAddGdtAmount] = useState('');
  const [addUsdcAmount, setAddUsdcAmount] = useState('');
  const [isPooling, setIsPooling] = useState(false);

  const handleAddLiquidity = async () => {
    if (!garudaAMM || !garudaToken || !mockUSDC || !addGdtAmount || !addUsdcAmount) return;
    setIsPooling(true);
    try {
      const gdtAmt = ethers.parseUnits(addGdtAmount, 18);
      const usdcAmt = ethers.parseUnits(addUsdcAmount, 18);

      showToast('Approving Tokens...', 'info');
      const tx1 = await garudaToken.approve(await garudaAMM.getAddress(), gdtAmt);
      await tx1.wait();
      const tx2 = await mockUSDC.approve(await garudaAMM.getAddress(), usdcAmt);
      await tx2.wait();

      showToast('Adding Liquidity to Pool...', 'info');
      const tx3 = await garudaAMM.addLiquidity(gdtAmt, usdcAmt);
      await tx3.wait();

      showToast(`Added ${addGdtAmount} GDT and ${addUsdcAmount} USDC successfully!`, 'success');
      setAddGdtAmount('');
      setAddUsdcAmount('');
      fetchData();
    } catch (err: any) { showToast(err?.reason || 'Add liquidity failed', 'error'); }
    finally { setIsPooling(false); }
  };

  return (
    <motion.section initial="hidden" animate="visible" variants={fadeInUp} className="glass rounded-3xl p-8 gradient-border max-w-lg mx-auto">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
        <Droplets size={20} className="text-cyan-400" /> Liquidity Pool
      </h2>
      <div className="space-y-4">
        <div className="bg-slate-100/40 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/30">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">GDT Deposit</span>
            <span className="text-xs text-slate-400 dark:text-slate-500">Bal: {connected ? formatTokenAmount(gdtBalance) : '0'}</span>
          </div>
          <div className="flex items-center gap-3">
            <input type="text" value={addGdtAmount} onChange={(e) => setAddGdtAmount(e.target.value)} placeholder="0.00"
              className="bg-transparent text-2xl font-bold text-slate-900 dark:text-white w-full outline-none placeholder:text-slate-500" />
            <div className="bg-slate-200 dark:bg-slate-700/60 px-3 py-1.5 rounded-xl text-sm font-semibold whitespace-nowrap text-slate-900 dark:text-white">GDT</div>
          </div>
        </div>

        <div className="flex justify-center text-slate-400"><LayoutDashboard size={16} /></div>

        <div className="bg-slate-100/40 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/30">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">USDC Deposit</span>
            <span className="text-xs text-slate-400 dark:text-slate-500">Bal: {connected ? formatTokenAmount(usdcBalance) : '0'}</span>
          </div>
          <div className="flex items-center gap-3">
            <input type="text" value={addUsdcAmount} onChange={(e) => setAddUsdcAmount(e.target.value)} placeholder="0.00"
              className="bg-transparent text-2xl font-bold text-slate-900 dark:text-white w-full outline-none placeholder:text-slate-500" />
            <div className="bg-slate-200 dark:bg-slate-700/60 px-3 py-1.5 rounded-xl text-sm font-semibold whitespace-nowrap text-slate-900 dark:text-white">USDC</div>
          </div>
        </div>

        {connected ? (
          <button onClick={handleAddLiquidity} disabled={isPooling || !addGdtAmount || !addUsdcAmount}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white py-3.5 rounded-2xl text-sm font-bold transition-all disabled:opacity-50">
            {isPooling ? <><Loader2 size={16} className="animate-spin inline mr-2" />Adding...</> : 'Add Liquidity'}
          </button>
        ) : (
          <button onClick={connect}
            className="w-full bg-gradient-to-r from-primary to-secondary text-white py-3.5 rounded-2xl text-sm font-bold transition-all disabled:opacity-50">
            Connect Wallet to Add Liquidity
          </button>
        )}
      </div>
    </motion.section>
  );
}
