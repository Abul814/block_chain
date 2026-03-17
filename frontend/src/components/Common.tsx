import { motion, useMotionValue, useTransform } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';
import { useEffect } from 'react';
import { ethers } from 'ethers';

export function TiltCard({ children, className = '' }: { children: React.ReactNode, className?: string }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useTransform(y, [-100, 100], [10, -10]);
  const rotateY = useTransform(x, [-100, 100], [-10, 10]);

  function handleMouse(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - rect.left - rect.width / 2);
    y.set(e.clientY - rect.top - rect.height / 2);
  }

  return (
    <motion.div
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
      onMouseMove={handleMouse}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      className={`relative ${className}`}
    >
      <div style={{ transform: 'translateZ(20px)' }}>{children}</div>
    </motion.div>
  );
}

export const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: 'easeOut' },
  }),
};

export const stagger = { visible: { transition: { staggerChildren: 0.1 } } };

export type ToastType = 'success' | 'error' | 'info';
export interface ToastData { message: string; type: ToastType; }

export function Toast({ toast, onClose }: { toast: ToastData; onClose: () => void }) {
  useEffect(() => { const t = setTimeout(onClose, 5000); return () => clearTimeout(t); }, [onClose]);
  const colors = { 
    success: 'border-green-500/40 bg-green-500/10 text-green-300',
    error: 'border-red-500/40 bg-red-500/10 text-red-300',
    info: 'border-blue-500/40 bg-blue-500/10 text-blue-300' 
  };
  const icons = { 
    success: <CheckCircle2 size={16} />, 
    error: <AlertTriangle size={16} />, 
    info: <Sparkles size={16} /> 
  };
  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
      className={`fixed bottom-6 right-6 z-[100] flex items-center gap-3 px-5 py-3 rounded-2xl border backdrop-blur-xl shadow-2xl ${colors[toast.type]}`}>
      {icons[toast.type]}
      <span className="text-sm font-medium">{toast.message}</span>
    </motion.div>
  );
}

export function shortenAddress(addr: string) {
  return addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : '';
}

export function formatTokenAmount(raw: bigint, decimals = 18, dp = 2): string {
  const formatted = ethers.formatUnits(raw, decimals);
  return parseFloat(formatted).toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp });
}
