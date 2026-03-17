import { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Loader2 } from 'lucide-react';
import { fadeInUp, stagger, formatTokenAmount } from './Common';
import { ethers } from 'ethers';

interface LendingProps {
  connected: boolean;
  userDeposits: bigint;
  userBorrows: bigint;
  garudaLending: any;
  garudaToken: any;
  fetchData: () => Promise<void>;
  showToast: (message: string, type?: any) => void;
}

export function Lending({
  connected, userDeposits, userBorrows, garudaLending, garudaToken, fetchData, showToast
}: LendingProps) {
  const [depositAmount, setDepositAmount] = useState('');
  const [borrowAmount, setBorrowAmount] = useState('');
  const [isLending, setIsLending] = useState(false);

  const handleDeposit = async () => {
    if (!garudaLending || !garudaToken || !depositAmount) return;
    setIsLending(true);
    try {
      const amount = ethers.parseUnits(depositAmount, 18);
      const tx1 = await garudaToken.approve(await garudaLending.getAddress(), amount);
      await tx1.wait();
      const tx2 = await garudaLending.deposit(amount);
      await tx2.wait();
      showToast(`Deposited ${depositAmount} GDT as collateral`, 'success');
      setDepositAmount('');
      fetchData();
    } catch (err: any) { showToast(err?.reason || 'Deposit failed', 'error'); }
    finally { setIsLending(false); }
  };

  const handleBorrow = async () => {
    if (!garudaLending || !borrowAmount) return;
    setIsLending(true);
    try {
      const amount = ethers.parseUnits(borrowAmount, 18);
      const tx = await garudaLending.borrow(amount);
      await tx.wait();
      showToast(`Borrowed ${borrowAmount} GDT`, 'success');
      setBorrowAmount('');
      fetchData();
    } catch (err: any) { showToast(err?.reason || 'Borrow failed', 'error'); }
    finally { setIsLending(false); }
  };

  const handleRepay = async () => {
    if (!garudaLending || !garudaToken || userBorrows === 0n) return;
    setIsLending(true);
    try {
      const tx1 = await garudaToken.approve(await garudaLending.getAddress(), userBorrows);
      await tx1.wait();
      const tx2 = await garudaLending.repay(userBorrows);
      await tx2.wait();
      showToast('Repaid all borrows!', 'success');
      fetchData();
    } catch (err: any) { showToast(err?.reason || 'Repay failed', 'error'); }
    finally { setIsLending(false); }
  };

  return (
    <motion.section initial="hidden" animate="visible" variants={stagger} className="glass rounded-3xl p-8 gradient-border text-slate-900 dark:text-white">
      <motion.h2 variants={fadeInUp} custom={0} className="text-xl font-bold mb-6 flex items-center gap-2">
        <ShieldCheck size={20} className="text-primary" /> Lending & Borrowing
      </motion.h2>
      {!connected ? (
        <p className="text-slate-500 dark:text-slate-400 text-sm">Connect your wallet to use lending features.</p>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-white dark:bg-slate-800/30 rounded-2xl border border-slate-200 dark:border-slate-700/30">
              <p className="text-xs text-slate-500 dark:text-slate-400">Your Deposits</p>
              <p className="text-2xl font-bold mt-1">{formatTokenAmount(userDeposits)} <span className="text-sm text-slate-500 dark:text-slate-400">GDT</span></p>
            </div>
            <div className="p-4 bg-white dark:bg-slate-800/30 rounded-2xl border border-slate-200 dark:border-slate-700/30">
              <p className="text-xs text-slate-500 dark:text-slate-400">Your Borrows</p>
              <p className="text-2xl font-bold mt-1 text-red-600 dark:text-red-400">{formatTokenAmount(userBorrows)} <span className="text-sm text-slate-500 dark:text-slate-400">GDT</span></p>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800/30 rounded-2xl p-5 border border-slate-200 dark:border-slate-700/30">
            <p className="text-sm font-semibold mb-3">Deposit Collateral</p>
            <div className="flex gap-3">
              <input type="text" value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)} placeholder="Amount GDT"
                className="flex-1 bg-slate-100 dark:bg-slate-900/60 rounded-xl px-4 py-2.5 text-sm outline-none border border-slate-200 dark:border-slate-700/30 focus:border-primary/40 transition-colors text-slate-900 dark:text-white" />
              <button onClick={handleDeposit} disabled={isLending || !depositAmount}
                className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50">
                {isLending ? <Loader2 size={16} className="animate-spin" /> : 'Deposit'}
              </button>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800/30 rounded-2xl p-5 border border-slate-200 dark:border-slate-700/30">
            <p className="text-sm font-semibold mb-2">Borrow (80% LTV)</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Max borrow: {formatTokenAmount(userDeposits * 80n / 100n - userBorrows)} GDT</p>
            <div className="flex gap-3">
              <input type="text" value={borrowAmount} onChange={(e) => setBorrowAmount(e.target.value)} placeholder="Amount GDT"
                className="flex-1 bg-slate-100 dark:bg-slate-900/60 rounded-xl px-4 py-2.5 text-sm outline-none border border-slate-200 dark:border-slate-700/30 focus:border-primary/40 transition-colors text-slate-900 dark:text-white" />
              <button onClick={handleBorrow} disabled={isLending || !borrowAmount}
                className="bg-secondary hover:bg-secondary/90 text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50">
                {isLending ? <Loader2 size={16} className="animate-spin" /> : 'Borrow'}
              </button>
            </div>
          </div>
          {userBorrows > 0n && (
            <button onClick={handleRepay} disabled={isLending}
              className="w-full bg-green-500/20 hover:bg-green-500/30 text-green-600 dark:text-green-400 border border-green-500/30 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-50">
              {isLending ? <Loader2 size={16} className="animate-spin inline mr-2" /> : null}
              Repay All ({formatTokenAmount(userBorrows)} GDT)
            </button>
          )}
        </div>
      )}
    </motion.section>
  );
}
