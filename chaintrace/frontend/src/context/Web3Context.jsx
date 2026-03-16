import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import TraceabilityABI    from "../utils/abis/Traceability.json";
import CertificationABI   from "../utils/abis/Certification.json";
import AccessControlABI   from "../utils/abis/ChainAccessControl.json";
import contractAddresses  from "../utils/contractAddresses.json";

const Web3Context = createContext(null);

export function Web3Provider({ children }) {
  const [provider,       setProvider]       = useState(null);
  const [signer,         setSigner]         = useState(null);
  const [account,        setAccount]        = useState(null);
  const [network,        setNetwork]        = useState(null);
  const [isConnected,    setIsConnected]    = useState(false);
  const [isLoading,      setIsLoading]      = useState(false);
  const [error,          setError]          = useState(null);

  // Contract instances
  const [traceContract,  setTraceContract]  = useState(null);
  const [certContract,   setCertContract]   = useState(null);
  const [accessContract, setAccessContract] = useState(null);

  const initContracts = useCallback((signer) => {
    const trace  = new ethers.Contract(contractAddresses.contracts.Traceability,       TraceabilityABI.abi,   signer);
    const cert   = new ethers.Contract(contractAddresses.contracts.Certification,      CertificationABI.abi,  signer);
    const access = new ethers.Contract(contractAddresses.contracts.ChainAccessControl, AccessControlABI.abi,  signer);
    setTraceContract(trace);
    setCertContract(cert);
    setAccessContract(access);
  }, []);

  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      setError("MetaMask not found. Please install it.");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const _provider = new ethers.BrowserProvider(window.ethereum);
      await _provider.send("eth_requestAccounts", []);
      const _signer  = await _provider.getSigner();
      const _account = await _signer.getAddress();
      const _network = await _provider.getNetwork();

      setProvider(_provider);
      setSigner(_signer);
      setAccount(_account);
      setNetwork(_network);
      setIsConnected(true);
      initContracts(_signer);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [initContracts]);

  const disconnectWallet = useCallback(() => {
    setProvider(null); setSigner(null); setAccount(null);
    setNetwork(null);  setIsConnected(false);
    setTraceContract(null); setCertContract(null); setAccessContract(null);
  }, []);

  // Auto-reconnect
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (accs) => {
        if (accs.length === 0) disconnectWallet();
        else connectWallet();
      });
      window.ethereum.on("chainChanged", () => window.location.reload());
    }
    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners("accountsChanged");
        window.ethereum.removeAllListeners("chainChanged");
      }
    };
  }, [connectWallet, disconnectWallet]);

  return (
    <Web3Context.Provider value={{
      provider, signer, account, network,
      isConnected, isLoading, error,
      traceContract, certContract, accessContract,
      connectWallet, disconnectWallet
    }}>
      {children}
    </Web3Context.Provider>
  );
}

export const useWeb3 = () => {
  const ctx = useContext(Web3Context);
  if (!ctx) throw new Error("useWeb3 must be inside Web3Provider");
  return ctx;
};
