import { motion } from 'framer-motion';
import { Zap, LayoutDashboard, Repeat, Droplets, FlaskConical, ShieldCheck, Gift, BarChart3, Landmark, Image as ImageIcon, GraduationCap, Sun, Moon, Wallet, LogOut, Loader2 } from 'lucide-react';
import { shortenAddress } from './Common';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'swap', label: 'Swap', icon: Repeat },
  { id: 'pool', label: 'Pool', icon: Droplets },
  { id: 'earn', label: 'Earn', icon: FlaskConical },
  { id: 'lend', label: 'Lend', icon: ShieldCheck },
  { id: 'governance', label: 'Governance', icon: Landmark },
  { id: 'nft', label: 'NFTs', icon: ImageIcon },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'rewards', label: 'Rewards', icon: Gift },
];

interface NavbarProps {
  activeTab: string;
  setActiveTab: (id: string) => void;
  studentMode: boolean;
  setStudentMode: (on: boolean) => void;
  isDark: boolean;
  setIsDark: (dark: boolean) => void;
  connected: boolean;
  address: string | null;
  chainId: number | null;
  isConnecting: boolean;
  connect: () => void;
  disconnect: () => void;
}

export function Navbar({
  activeTab, setActiveTab, studentMode, setStudentMode, isDark, setIsDark,
  connected, address, chainId, isConnecting, connect, disconnect
}: NavbarProps) {
  return (
    <nav className="glass-strong sticky top-0 z-50 border-b border-slate-200 dark:border-slate-800/50 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center text-slate-900 dark:text-white">
          <div className="flex items-center gap-2.5 group cursor-pointer">
            <div className="relative">
              <Zap className="text-primary w-8 h-8 fill-primary/20 transition-all group-hover:scale-110" />
              <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <span className="text-xl font-extrabold gradient-text tracking-tight">GarudaDeFi</span>
          </div>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button key={item.id} onClick={() => setActiveTab(item.id)}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                  activeTab === item.id ? 'text-primary dark:text-white bg-white dark:bg-slate-800/60 shadow-sm dark:shadow-none' : 'text-slate-500 dark:text-slate-400 hover:text-primary dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-800/30'
                }`}>
                <item.icon size={16} />{item.label}
                {activeTab === item.id && (
                  <motion.div layoutId="nav-indicator" className="absolute bottom-0 left-3 right-3 h-0.5 bg-gradient-to-r from-primary to-secondary rounded-full" />
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => setStudentMode(!studentMode)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 ${
                studentMode ? 'bg-accent/15 text-accent border border-accent/30' : 'bg-slate-200 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700/50 hover:bg-slate-300 dark:hover:bg-slate-700/60'
              }`}>
              < GraduationCap size={14} />
              <span className="hidden sm:inline">Student</span> {studentMode ? 'ON' : 'OFF'}
            </button>

            <button
              onClick={() => setIsDark(!isDark)}
              className="p-2 rounded-full bg-slate-200 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-slate-700/60 transition-all border border-slate-300 dark:border-slate-700/50"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {connected && address ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700/50 text-xs">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  {chainId && <span className="text-slate-500 dark:text-slate-400">{chainId === 31337 ? 'Hardhat' : chainId === 1337 ? 'Ganache' : `Chain ${chainId}`}</span>}
                </div>
                <button onClick={disconnect}
                  className="flex items-center gap-2 bg-slate-200 dark:bg-slate-800 hover:bg-red-500/10 border border-slate-300 dark:border-slate-700/50 hover:border-red-500/30 text-slate-700 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300">
                  <Wallet size={16} />
                  {shortenAddress(address)}
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <button onClick={connect} disabled={isConnecting}
                className="flex items-center gap-2 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 shadow-glow-primary disabled:opacity-50">
                {isConnecting ? <Loader2 size={16} className="animate-spin" /> : <Wallet size={16} />}
                {isConnecting ? 'Connecting…' : 'Connect'}
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
