// src/components/Header.tsx - COMPLETE WITH WALLET LOGIC
import React from "react";
// --- Wallet Imports ---
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
// --- Icon Imports (Assuming these are correct) ---
import MainIcon from "../assets/icons/mainIcon.tsx";
import WalletIcon from "../assets/icons/WalletIcon.tsx";

interface HeaderProps {
  onRefresh: () => void;
}

const Header: React.FC<HeaderProps> = ({ onRefresh }) => {
  // Get connection status from wagmi
  const { address } = useAccount();
  console.log(address, onRefresh);

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <header className="app-header">
      <div className="logo-section">
        <span className="app-logo">
          <MainIcon />
        </span>
        <h1 className="app-title">Token Portfolio</h1>
      </div>

      <div className="wallet-section">
        <ConnectButton.Custom>
          {({ account, chain, openConnectModal, mounted }) => {
            const connected = mounted && account && chain;

            if (connected) {
              return (
                <button
                  onClick={openConnectModal}
                  className="connect-wallet-button connected-state"
                >
                  <span className="wallet-address">
                    {formatAddress(account.address)}
                  </span>
                </button>
              );
            }
            return (
              <button
                onClick={openConnectModal}
                className="connect-wallet-button"
              >
                <span>
                  <WalletIcon />
                </span>
                Connect Wallet
              </button>
            );
          }}
        </ConnectButton.Custom>
      </div>
    </header>
  );
};

export default Header;
