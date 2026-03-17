import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Landmark, ArrowRight, CheckCircle2, XCircle, Plus } from 'lucide-react';
import { fadeInUp, stagger, TiltCard, formatTokenAmount } from './Common';
import { ethers } from 'ethers';

interface GovernanceProps {
  connected: boolean;
  garudaDAO: ethers.Contract | null;
  gdtBalance: bigint;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export function Governance({ connected, garudaDAO, gdtBalance, showToast }: GovernanceProps) {
  const [proposals, setProposals] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newDesc, setNewDesc] = useState('');
  const [newDuration, setNewDuration] = useState('7');

  const fetchProposals = async () => {
    if (!garudaDAO) return;
    try {
      const countStr = await garudaDAO.proposalCount();
      const count = Number(countStr);
      let props = [];
      for (let i = count; i > 0; i--) {
        const p = await garudaDAO.getProposal(i);
        props.push({ id: i, ...p });
      }
      setProposals(props);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (connected) fetchProposals();
  }, [connected, garudaDAO]);

  const handleVote = async (id: number, support: boolean) => {
    if (!garudaDAO) return;
    setLoading(true);
    try {
      showToast(`Casting ${support ? 'Yes' : 'No'} vote...`, 'info');
      const tx = await garudaDAO.vote(id, support);
      await tx.wait();
      showToast('Vote cast successfully!', 'success');
      fetchProposals();
    } catch (err: any) {
      showToast(err?.reason || 'Voting failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!garudaDAO) return;
    setIsCreating(true);
    try {
      showToast('Creating proposal...', 'info');
      const tx = await garudaDAO.createProposal(newDesc, Number(newDuration));
      await tx.wait();
      showToast('Proposal created successfully!', 'success');
      setNewDesc('');
      fetchProposals();
    } catch (err: any) {
      showToast(err?.reason || 'Failed to create proposal', 'error');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
      <header className="flex flex-col gap-2 mb-2">
        <h2 className="text-2xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
          <Landmark className="text-primary" /> DAO Governance
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Propose and vote on protocol upgrades using your GDT weight.</p>
      </header>

      {/* Voting Power */}
      <TiltCard className="glass rounded-3xl p-6 border-slate-200 dark:border-slate-800/50 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-1">Your Voting Power</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">{connected ? formatTokenAmount(gdtBalance) : '—'}</h3>
            <span className="text-primary font-bold">GDT</span>
          </div>
        </div>
        {connected && (
          <div className="w-full sm:w-auto p-4 rounded-xl bg-primary/10 border border-primary/20">
            <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">1 GDT = 1 Vote</p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">Acquire more GDT to increase your influence.</p>
          </div>
        )}
      </TiltCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Proposals List */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Active Proposals</h3>
          {!connected ? (
            <div className="p-8 text-center text-slate-500 dark:text-slate-400 glass rounded-2xl border border-slate-200 dark:border-slate-700/50">
              Connect wallet to view and vote on proposals.
            </div>
          ) : proposals.length === 0 ? (
            <div className="p-8 text-center text-slate-500 dark:text-slate-400 glass rounded-2xl border border-slate-200 dark:border-slate-700/50">
              No active proposals at the moment.
            </div>
          ) : (
            proposals.map((p) => {
              const yesFormat = parseFloat(ethers.formatEther(p.yesVotes));
              const noFormat = parseFloat(ethers.formatEther(p.noVotes));
              const total = yesFormat + noFormat;
              const yesPct = total === 0 ? 0 : (yesFormat / total) * 100;
              const noPct = total === 0 ? 0 : (noFormat / total) * 100;
              const isActive = (Number(p.endTime) * 1000) > Date.now();

              return (
                <motion.div key={p.id} variants={fadeInUp} className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800/50 group hover:border-primary/30 transition-all">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="text-xs font-bold text-slate-400 mb-1 block">Proposal #{p.id}</span>
                      <h4 className="text-md font-bold text-slate-900 dark:text-white">{p.description}</h4>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-lg ${isActive ? 'bg-green-500/10 text-green-500' : 'bg-slate-500/10 text-slate-500'}`}>
                      {isActive ? 'Active' : 'Closed'}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-emerald-500">Yes: {yesPct.toFixed(1)}%</span>
                      <span className="text-rose-500">No: {noPct.toFixed(1)}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden flex">
                      <div className="h-full bg-emerald-500 transition-all" style={{ width: `${yesPct}%` }} />
                      <div className="h-full bg-rose-500 transition-all" style={{ width: `${noPct}%` }} />
                    </div>
                  </div>

                  {isActive && (
                    <div className="flex gap-3 mt-5">
                      <button onClick={() => handleVote(p.id, true)} disabled={loading}
                        className="flex-1 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-sm border border-emerald-500/20 hover:border-emerald-500/40 transition-all flex items-center justify-center gap-2">
                        <CheckCircle2 size={16} /> Vote Yes
                      </button>
                      <button onClick={() => handleVote(p.id, false)} disabled={loading}
                        className="flex-1 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold text-sm border border-rose-500/20 hover:border-rose-500/40 transition-all flex items-center justify-center gap-2">
                        <XCircle size={16} /> Vote No
                      </button>
                    </div>
                  )}
                </motion.div>
              );
            })
          )}
        </div>

        {/* Create Proposal */}
        <div className="glass rounded-3xl p-6 border-slate-200 dark:border-slate-800/50 h-fit">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Create Proposal</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
            Have an idea to improve GarudaDeFi? Submit a proposal for the community to vote on. Requires a minimum of 100 GDT.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Description</label>
              <textarea 
                value={newDesc} onChange={e => setNewDesc(e.target.value)}
                placeholder="E.g., Increase staking rewards by 5%..."
                className="w-full bg-slate-100 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700/50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-slate-800 dark:text-white resize-none h-24"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Duration (Days)</label>
              <input 
                type="number" value={newDuration} onChange={e => setNewDuration(e.target.value)} min="1" max="30"
                className="w-full bg-slate-100 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700/50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-slate-800 dark:text-white"
              />
            </div>
            
            <button onClick={handleCreate} disabled={!connected || isCreating || !newDesc}
              className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-bold text-sm shadow-glow-primary hover:shadow-glow-secondary transition-all disabled:opacity-50 flex justify-center items-center gap-2">
              <Plus size={16} /> {isCreating ? 'Creating...' : 'Submit Proposal'}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
