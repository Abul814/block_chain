import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { ethers } from 'ethers';

interface Web3State {
  provider: ethers.BrowserProvider | null;
  signer: ethers.Signer | null;
  address: string;
  chainId: number | null;
  balance: string;
  isConnecting: boolean;
  error: string;
  connect: () => Promise<void>;
  disconnect: () => void;
}

const Web3Context = createContext<Web3State>({
  provider: null,
  signer: null,
  address: '',
  chainId: null,
  balance: '0',
  isConnecting: false,
  error: '',
  connect: async () => {},
  disconnect: () => {},
});

export const useWeb3 = () => useContext(Web3Context);

const SUPPORTED_CHAINS: Record<number, string> = {
  31337: 'Hardhat',
  1337: 'Ganache',
  80002: 'Polygon Amoy',
};

export function Web3Provider({ children }: { children: ReactNode }) {
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.Signer | null>(null);
  const [address, setAddress] = useState('');
  const [chainId, setChainId] = useState<number | null>(null);
  const [balance, setBalance] = useState('0');
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');

  const fetchBalance = useCallback(async (prov: ethers.BrowserProvider, addr: string) => {
    try {
      const bal = await prov.getBalance(addr);
      setBalance(ethers.formatEther(bal));
    } catch {
      setBalance('0');
    }
  }, []);

  const connect = useCallback(async () => {
    if (typeof window === 'undefined' || !(window as any).ethereum) {
      setError('MetaMask not detected. Please install MetaMask.');
      return;
    }

    setIsConnecting(true);
    setError('');

    try {
      const ethereum = (window as any).ethereum;
      const browserProvider = new ethers.BrowserProvider(ethereum);
      await ethereum.request({ method: 'eth_requestAccounts' });

      const s = await browserProvider.getSigner();
      const addr = await s.getAddress();
      const network = await browserProvider.getNetwork();
      const chain = Number(network.chainId);

      setProvider(browserProvider);
      setSigner(s);
      setAddress(addr);
      setChainId(chain);
      await fetchBalance(browserProvider, addr);

      if (!SUPPORTED_CHAINS[chain]) {
        setError(`Unsupported network (chainId: ${chain}). Switch to Hardhat, Ganache, or Polygon Amoy.`);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to connect wallet');
    } finally {
      setIsConnecting(false);
    }
  }, [fetchBalance]);

  const disconnect = useCallback(() => {
    setProvider(null);
    setSigner(null);
    setAddress('');
    setChainId(null);
    setBalance('0');
    setError('');
  }, []);

  // Listen for account/chain changes
  useEffect(() => {
    const ethereum = (window as any)?.ethereum;
    if (!ethereum) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnect();
      } else if (provider) {
        setAddress(accounts[0]);
        fetchBalance(provider, accounts[0]);
      }
    };

    const handleChainChanged = () => {
      window.location.reload();
    };

    ethereum.on('accountsChanged', handleAccountsChanged);
    ethereum.on('chainChanged', handleChainChanged);

    return () => {
      ethereum.removeListener('accountsChanged', handleAccountsChanged);
      ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [provider, disconnect, fetchBalance]);

  return (
    <Web3Context.Provider value={{
      provider, signer, address, chainId, balance,
      isConnecting, error, connect, disconnect,
    }}>
      {children}
    </Web3Context.Provider>
  );
}
