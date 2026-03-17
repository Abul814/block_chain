import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, GraduationCap, ArrowRight, Wallet, Loader2, AlertTriangle, Sparkles, ExternalLink } from 'lucide-react';
import { useWeb3 } from './Web3Context';
import { useContracts } from './useContracts';
import { 
  Toast, ToastData, ToastType, 
  fadeInUp, stagger 
} from './components/Common';
import { Navbar } from './components/Navbar';
import { StatsBar } from './components/StatsBar';
import { Dashboard } from './components/Dashboard';
import { Swap } from './components/Swap';
import { Pool } from './components/Pool';
import { Earn } from './components/Earn';
import { Lending } from './components/Lending';
import { Governance } from './components/Governance';
import { NFTGallery } from './components/NFTGallery';
import { Rewards } from './components/Rewards';
import { Analytics } from './components/Analytics';
import { Sidebar } from './components/Sidebar';

function App() {
  const { address, balance, isConnecting, error: web3Error, connect, disconnect, chainId } = useWeb3();
  const { garudaToken, mockUSDC, garudaAMM, garudaLending, garudaFarming, garudaOptimizer, garudaNFT, garudaDAO } = useContracts();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [studentMode, setStudentMode] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [toast, setToast] = useState<ToastData | null>(null);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // ── Balances ──
  const [gdtBalance, setGdtBalance] = useState<bigint>(0n);
  const [usdcBalance, setUsdcBalance] = useState<bigint>(0n);

  // ── AMM state ──
  const [reserveA, setReserveA] = useState<bigint>(0n);
  const [reserveB, setReserveB] = useState<bigint>(0n);

  // ── Pool state ──
  const [lpBalance, setLpBalance] = useState<bigint>(0n);

  // ── Lending state ──
  const [userDeposits, setUserDeposits] = useState<bigint>(0n);
  const [userBorrows, setUserBorrows] = useState<bigint>(0n);

  // ── Farming state ──
  const [userStaked, setUserStaked] = useState<bigint>(0n);
  const [earnedRewards, setEarnedRewards] = useState<bigint>(0n);

  // ── NFTs state ──
  const [hasClaimedNFT, setHasClaimedNFT] = useState(false);
  const [isMinting, setIsMinting] = useState(false);

  // ── Optimizer state ──
  const [bestPool, setBestPool] = useState<{ address: string; apy: number; name: string } | null>(null);

  const showToast = useCallback((message: string, type: ToastType = 'info') => setToast({ message, type }), []);

  // ── Fetch on-chain data ──
  const fetchData = useCallback(async () => {
    if (!address) return;
    try {
      if (garudaToken) setGdtBalance(await garudaToken.balanceOf(address));
      if (mockUSDC) setUsdcBalance(await mockUSDC.balanceOf(address));
      if (garudaAMM) {
        setReserveA(await garudaAMM.reserveA());
        setReserveB(await garudaAMM.reserveB());
        setLpBalance(await garudaAMM.balanceOf(address));
      }
      if (garudaLending) {
        setUserDeposits(await garudaLending.deposits(address));
        setUserBorrows(await garudaLending.borrows(address));
      }
      if (garudaFarming) {
        setUserStaked(await garudaFarming.balanceOf(address));
        setEarnedRewards(await garudaFarming.earned(address));
      }
      if (garudaNFT) {
        setHasClaimedNFT(await garudaNFT.hasMinted(address));
      }
      if (garudaOptimizer) {
        const [poolAddr, apy, name] = await garudaOptimizer.suggestBestPool();
        setBestPool({ address: poolAddr, apy: Number(apy) / 100, name });
      }
    } catch (e) {
      console.error('Fetch data error:', e);
    }
  }, [address, garudaToken, mockUSDC, garudaAMM, garudaLending, garudaFarming, garudaNFT, garudaOptimizer]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // ── NFT Minting action ──
  const handleMintNFT = async () => {
    if (!garudaNFT) return;
    setIsMinting(true);
    try {
      showToast('Minting your Early Adopter NFT...', 'info');
      const tx = await garudaNFT.claimEarlyAdopterNFT();
      await tx.wait();
      showToast('NFT Claimed Successfully! Check Rewards tab.', 'success');
      fetchData();
    } catch (err: any) { showToast(err?.reason || 'Minting failed', 'error'); }
    finally { setIsMinting(false); }
  };

  const connected = !!address;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-surface-950 text-slate-800 dark:text-slate-50 font-sans bg-mesh overflow-x-hidden">
      <Navbar 
        activeTab={activeTab} setActiveTab={setActiveTab}
        studentMode={studentMode} setStudentMode={setStudentMode}
        isDark={isDark} setIsDark={setIsDark}
        connected={connected} address={address} chainId={chainId}
        isConnecting={isConnecting} connect={connect} disconnect={disconnect}
      />

      {/* ── Web3 Error Banner ── */}
      {web3Error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-sm text-red-600 dark:text-red-300">
            <AlertTriangle size={18} className="shrink-0" />
            {web3Error}
          </div>
        </div>
      )}

      {/* ── Student Mode Banner ── */}
      {studentMode && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className="p-4 bg-accent/10 border border-accent/20 rounded-2xl flex items-start gap-4">
            <GraduationCap className="text-accent shrink-0 mt-0.5" size={22} />
            <div>
              <h3 className="text-sm font-bold text-accent">🎓 Student Mode Active</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Safe-learning environment enabled. Transaction limits are lowered and educational tooltips explain DeFi concepts.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* ── Hero (only when not connected) ── */}
      {!connected && (
        <motion.section initial="hidden" animate="visible" variants={stagger} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 text-center text-slate-900 dark:text-white">
          <motion.div variants={fadeInUp} custom={0} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-6">
            <Sparkles size={14} /> India's First AI-Powered DeFi Super App
          </motion.div>
          <motion.h1 variants={fadeInUp} custom={1} className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
            The Future of <span className="gradient-text">Indian DeFi</span><br />Starts Here
          </motion.h1>
          <motion.p variants={fadeInUp} custom={2} className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Swap, earn, lend, and optimize yields with AI-powered intelligence on Polygon.
          </motion.p>
          <motion.div variants={fadeInUp} custom={3} className="flex flex-wrap justify-center gap-4">
            <button onClick={connect}
              className="flex items-center gap-2 bg-gradient-to-r from-primary to-secondary text-white px-8 py-3.5 rounded-2xl text-sm font-bold transition-all duration-300 shadow-glow-primary hover:shadow-glow-secondary hover:scale-[1.03]">
              {isConnecting ? <Loader2 size={16} className="animate-spin" /> : <><Wallet size={16} /> Connect Wallet <ArrowRight size={16} /></>}
            </button>
          </motion.div>
        </motion.section>
      )}

      <StatsBar 
        connected={connected} reserveA={reserveA} reserveB={reserveB} 
        lpBalance={lpBalance} earnedRewards={earnedRewards} 
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {activeTab === 'dashboard' && (
                <Dashboard 
                  key="dashboard" connected={connected} balance={balance} 
                  gdtBalance={gdtBalance} usdcBalance={usdcBalance} 
                  lpBalance={lpBalance} bestPool={bestPool} 
                />
              )}

              {activeTab === 'swap' && (
                <Swap 
                  key="swap" connected={connected} reserveA={reserveA} reserveB={reserveB}
                  gdtBalance={gdtBalance} usdcBalance={usdcBalance}
                  garudaAMM={garudaAMM} garudaToken={garudaToken} mockUSDC={mockUSDC}
                  fetchData={fetchData} showToast={showToast} connect={connect}
                />
              )}

              {activeTab === 'pool' && (
                <Pool 
                  key="pool" connected={connected} gdtBalance={gdtBalance} usdcBalance={usdcBalance}
                  garudaAMM={garudaAMM} garudaToken={garudaToken} mockUSDC={mockUSDC}
                  fetchData={fetchData} showToast={showToast} connect={connect}
                />
              )}

              {activeTab === 'earn' && (
                <Earn 
                  key="earn" connected={connected} earnedRewards={earnedRewards}
                  userStaked={userStaked} lpBalance={lpBalance}
                  garudaFarming={garudaFarming} garudaAMM={garudaAMM}
                  fetchData={fetchData} showToast={showToast}
                />
              )}

              {activeTab === 'lend' && (
                <Lending 
                  key="lend" connected={connected} userDeposits={userDeposits} userBorrows={userBorrows}
                  garudaLending={garudaLending} garudaToken={garudaToken}
                  fetchData={fetchData} showToast={showToast}
                />
              )}

              {activeTab === 'governance' && (
                <Governance 
                  key="governance" connected={connected} garudaDAO={garudaDAO} 
                  gdtBalance={gdtBalance} showToast={showToast}
                />
              )}

              {activeTab === 'nft' && (
                <NFTGallery 
                  key="nft" connected={connected} hasClaimedNFT={hasClaimedNFT}
                  isMinting={isMinting} handleMintNFT={handleMintNFT} showToast={showToast}
                />
              )}

              {activeTab === 'rewards' && (
                <Rewards 
                  key="rewards" connected={connected} hasClaimedNFT={hasClaimedNFT}
                  isMinting={isMinting} handleMintNFT={handleMintNFT} connect={connect}
                />
              )}
              {activeTab === 'analytics' && (
                <Analytics key="analytics" />
              )}
            </AnimatePresence>
          </div>

          <Sidebar connected={connected} address={address} balance={balance} chainId={chainId} />
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-200 dark:border-slate-800/50 bg-white/30 dark:bg-transparent backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <Zap className="text-primary w-6 h-6 fill-primary/20" />
              <span className="text-lg font-extrabold gradient-text">GarudaDeFi</span>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
              <span className="opacity-50">India's First AI-Powered DeFi App</span>
              <a href="https://github.com/hasanfq6" target="_blank" rel="noopener noreferrer" className="hover:text-amber-500 transition-colors flex items-center gap-1 font-bold">
                by Hasanfq6 <ExternalLink size={12} />
              </a>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-600">© 2026 GarudaDeFi. Built with Hardhat.</p>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {toast && <Toast toast={toast} onClose={() => setToast(null)} />}
      </AnimatePresence>
    </div>
  );
}

export default App;
