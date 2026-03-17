import { useMemo } from 'react';
import { ethers } from 'ethers';
import { useWeb3 } from './Web3Context';

import addresses from './contracts/addresses.json';
import GarudaTokenABI from './contracts/GarudaToken.json';
import MockUSDCABI from './contracts/MockUSDC.json';
import GarudaAMMABI from './contracts/GarudaAMM.json';
import GarudaLendingABI from './contracts/GarudaLending.json';
import GarudaFarmingABI from './contracts/GarudaFarming.json';
import GarudaNFTABI from './contracts/GarudaNFT.json';
import GarudaDAOABI from './contracts/GarudaDAO.json';
import GarudaOptimizerABI from './contracts/GarudaOptimizer.json';

function getContract(
  address: string,
  abi: any[],
  signerOrProvider: ethers.Signer | ethers.Provider | null
) {
  if (!signerOrProvider) return null;
  return new ethers.Contract(address, abi, signerOrProvider);
}

export function useContracts() {
  const { signer, provider } = useWeb3();
  const conn = signer || provider;

  return useMemo(() => ({
    garudaToken: getContract(addresses.GarudaToken, GarudaTokenABI.abi, conn),
    mockUSDC: getContract(addresses.MockUSDC, MockUSDCABI.abi, conn),
    garudaAMM: getContract(addresses.GarudaAMM, GarudaAMMABI.abi, conn),
    garudaLending: getContract(addresses.GarudaLending, GarudaLendingABI.abi, conn),
    garudaFarming: getContract(addresses.GarudaFarming, GarudaFarmingABI.abi, conn),
    garudaNFT: getContract(addresses.GarudaNFT, GarudaNFTABI.abi, conn),
    garudaDAO: getContract(addresses.GarudaDAO, GarudaDAOABI.abi, conn),
    garudaOptimizer: getContract(addresses.GarudaOptimizer, GarudaOptimizerABI.abi, conn),
    addresses,
  }), [conn]);
}
