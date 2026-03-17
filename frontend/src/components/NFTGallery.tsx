import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image as ImageIcon, Sparkles, Diamond, ShieldCheck, Crown, ExternalLink, Key, Gem } from 'lucide-react';
import { fadeInUp, stagger, TiltCard } from './Common';

interface NFTGalleryProps {
  connected: boolean;
  hasClaimedNFT: boolean;
  isMinting: boolean;
  handleMintNFT: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const mockMarketplace = [
  { id: 1, name: "Diamond Hands Garuda", price: "250 GDT", rarity: "Legendary", icon: Diamond, color: "text-blue-400", bg: "from-blue-500/20 to-purple-500/20" },
  { id: 2, name: "DeFi Degen Shield", price: "150 GDT", rarity: "Epic", icon: ShieldCheck, color: "text-emerald-400", bg: "from-emerald-500/20 to-teal-500/20" },
  { id: 3, name: "Yield Farmer Crown", price: "300 GDT", rarity: "Legendary", icon: Crown, color: "text-amber-400", bg: "from-amber-500/20 to-orange-500/20" },
  { id: 4, name: "Whale Key", price: "100 GDT", rarity: "Rare", icon: Key, color: "text-rose-400", bg: "from-rose-500/20 to-pink-500/20" },
  { id: 5, name: "Genesis Gem", price: "500 GDT", rarity: "Mythic", icon: Gem, color: "text-fuchsia-400", bg: "from-fuchsia-500/20 to-indigo-500/20" },
];

export function NFTGallery({ connected, hasClaimedNFT, isMinting, handleMintNFT, showToast }: NFTGalleryProps) {
  const [activeTab, setActiveTab] = useState<'collection' | 'marketplace'>('collection');

  const handleBuyClick = () => {
    showToast("Marketplace purchases are coming in v2!", "info");
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-2">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
            <ImageIcon className="text-primary" /> NFT Gallery & Market
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">View your Garuda achievements and explore digital assets.</p>
        </div>
        
        <div className="flex bg-slate-200/50 dark:bg-slate-800/50 p-1 rounded-xl self-start sm:self-auto border border-slate-300 dark:border-slate-700/50">
          <button 
            onClick={() => setActiveTab('collection')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'collection' ? 'bg-white dark:bg-slate-700 shadow-sm text-primary dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
          >
            My Collection
          </button>
          <button 
            onClick={() => setActiveTab('marketplace')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'marketplace' ? 'bg-white dark:bg-slate-700 shadow-sm text-primary dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
          >
            Marketplace
          </button>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {activeTab === 'collection' && (
          <motion.div key="collection" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
            {!connected ? (
               <div className="p-12 text-center text-slate-500 dark:text-slate-400 glass rounded-3xl border border-slate-200 dark:border-slate-700/50 flex flex-col items-center justify-center min-h-[400px]">
                 <ImageIcon size={48} className="mb-4 opacity-20" />
                 <p>Connect wallet to view your NFT collection.</p>
               </div>
            ) : hasClaimedNFT ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                <TiltCard className="relative overflow-hidden group aspect-[3/4] rounded-3xl border border-primary/30 bg-gradient-to-br from-slate-100 to-white dark:from-slate-800 dark:to-slate-900 shadow-xl flex flex-col cursor-pointer">
                  {/* Holographic overlay */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-secondary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />
                  
                  <div className="flex-1 flex items-center justify-center relative z-20">
                    <div className="relative">
                      <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full scale-150 animate-pulse" />
                      <Sparkles size={64} className="text-primary relative z-10 drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
                    </div>
                  </div>
                  
                  <div className="p-5 glass border-t border-white/20 dark:border-slate-700/50 relative z-20">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-primary mb-1 block">Garuda Achievement</span>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Early Adopter</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Minted on Polygon Localhost</p>
                  </div>
                </TiltCard>
              </div>
            ) : (
              <div className="p-12 text-center glass rounded-3xl border border-slate-200 dark:border-slate-700/50 flex flex-col items-center justify-center min-h-[400px]">
                 <div className="w-20 h-20 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center mb-6">
                   <ImageIcon size={32} className="text-slate-400" />
                 </div>
                 <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No NFTs Yet</h3>
                 <p className="text-slate-500 dark:text-slate-400 max-w-sm mb-6">You haven't claimed your Early Adopter badge or purchased any NFTs from the marketplace.</p>
                 <button 
                    onClick={handleMintNFT}
                    disabled={isMinting}
                    className="flex items-center gap-2 bg-gradient-to-r from-primary to-secondary text-white px-6 py-2.5 rounded-xl font-bold shadow-glow-primary hover:scale-105 transition-all disabled:opacity-50"
                  >
                   <Sparkles size={16} />
                   {isMinting ? 'Minting...' : 'Claim Free Badge'}
                 </button>
               </div>
            )}
          </motion.div>
        )}

        {activeTab === 'marketplace' && (
           <motion.div key="marketplace" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {mockMarketplace.map((nft) => (
                  <TiltCard key={nft.id} className="relative overflow-hidden group rounded-3xl border border-slate-200 dark:border-slate-700/50 bg-white dark:bg-slate-800/40 flex flex-col hover:border-primary/50 transition-all">
                    
                    <div className={`h-48 flex items-center justify-center bg-gradient-to-br ${nft.bg} relative`}>
                      <nft.icon size={56} className={`${nft.color} drop-shadow-lg group-hover:scale-110 transition-transform duration-500`} />
                      <div className="absolute top-3 right-3 px-2 py-1 rounded bg-black/20 backdrop-blur-md text-[10px] font-bold text-white uppercase tracking-wider">
                        {nft.rarity}
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="text-md font-bold text-slate-900 dark:text-white mb-4 line-clamp-1">{nft.name}</h3>
                      <div className="mt-auto flex items-center justify-between">
                        <div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mb-0.5">Price</p>
                          <p className="text-sm font-extrabold text-primary">{nft.price}</p>
                        </div>
                        <button onClick={handleBuyClick} className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-primary hover:text-white transition-colors">
                          <ExternalLink size={14} />
                        </button>
                      </div>
                    </div>
                  </TiltCard>
                ))}
             </div>
           </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
