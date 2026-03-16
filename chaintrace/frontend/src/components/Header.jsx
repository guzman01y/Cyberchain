import React from "react";
import { useWeb3 } from "../context/Web3Context";

export default function Header() {
  const { account, network, isConnected, isLoading, connectWallet, disconnectWallet } = useWeb3();

  const shortAddr = account
    ? account.slice(0, 6) + "..." + account.slice(-4)
    : null;

  return (
    <header className="app-header">
      <div className="logo">
        <div className="logo-icon">⛓</div>
        <div>
          <div className="logo-name">ChainTrace</div>
          <div className="logo-sub">PFA 4CIRR G5 — EMSI 2025-2026</div>
        </div>
      </div>

      <div className="wallet-info">
        {isConnected && network && (
          <span className="network-badge">
            {network.name === "unknown" ? "Localhost" : network.name}
          </span>
        )}

        <button
          className={`wallet-btn ${isConnected ? "connected" : ""}`}
          onClick={isConnected ? disconnectWallet : connectWallet}
          disabled={isLoading}
        >
          {isLoading ? (
            <><span className="spinner" /> Connecting...</>
          ) : isConnected ? (
            <><div className="status-dot" /> {shortAddr}</>
          ) : (
            <><div className="status-dot offline" /> Connect Wallet</>
          )}
        </button>
      </div>
    </header>
  );
}
