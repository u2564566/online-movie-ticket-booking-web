import { createContext, useContext, useEffect, useState } from 'react';
import { JsonRpcProvider, Wallet, Contract } from 'ethers';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext.jsx';

const RPC_URL = import.meta.env.VITE_RPC_URL || 'http://127.0.0.1:8545';
const DEV_PRIVATE_KEY = import.meta.env.VITE_DEV_PRIVATE_KEY;

const Web3Context = createContext(null);

export function Web3Provider({ children }) {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [contract, setContract] = useState(null);
  const [citContract, setCitContract] = useState(null);
  const [contractMeta, setContractMeta] = useState(null);
  const [citMeta, setCitMeta] = useState(null);
  const { user, updateWallet } = useAuth();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const mod = await import('../contracts/MovieTicket.json');
        const meta = mod.default || mod;
        const citMod = await import('../contracts/CIT.json');
        const citMeta = citMod.default || citMod;
        if (cancelled) return;
        setContractMeta(meta);
        setCitMeta(citMeta);

        if (!DEV_PRIVATE_KEY) {
          toast.error('VITE_DEV_PRIVATE_KEY missing in frontend/.env');
          return;
        }
        const rpc = new JsonRpcProvider(RPC_URL);
        const wallet = new Wallet(DEV_PRIVATE_KEY, rpc);
        const addr = await wallet.getAddress();
        if (cancelled) return;
        setProvider(rpc);
        setAccount(addr);
        if (meta?.address) {
          setContract(new Contract(meta.address, meta.abi, wallet));
        }
        if (citMeta?.address) {
          setCitContract(new Contract(citMeta.address, citMeta.abi, wallet));
        }
      } catch (err) {
        console.error(err);
        toast.error('Could not reach local Hardhat node at ' + RPC_URL);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (account && user && user.walletAddress !== account) {
      updateWallet(account).catch(() => {});
    }
  }, [account, user]);

  const connect = async () => account;

  return (
    <Web3Context.Provider value={{ account, provider, contract, citContract, connect, contractMeta, citMeta }}>
      {children}
    </Web3Context.Provider>
  );
}

export const useWeb3 = () => useContext(Web3Context);
