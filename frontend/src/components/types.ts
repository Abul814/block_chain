import { ToastType } from './Common';

export interface AppProps {
  address: string | null;
  balance: string;
  connected: boolean;
  gdtBalance: bigint;
  usdcBalance: bigint;
  lpBalance: bigint;
  reserveA: bigint;
  reserveB: bigint;
  earnedRewards: bigint;
  userStaked: bigint;
  userDeposits: bigint;
  userBorrows: bigint;
  hasClaimedNFT: boolean;
  bestPool: { address: string; apy: number; name: string } | null;
  fetchData: () => Promise<void>;
  showToast: (message: string, type?: ToastType) => void;
  studentMode: boolean;
}
