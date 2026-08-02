import React from 'react';
import { Wallet, Bell, Settings, ShieldCheck, Activity } from 'lucide-react';

export default function Navbar({ walletAddress, isConnecting, onConnectWallet }) {
  const shortAddress = walletAddress
    ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
    : null;

  return (
    <header className="sticky top-0 z-50 bg-[#07110e] border-b border-emerald-900/60 px-4 sm:px-8 py-3.5 flex items-center justify-between text-xs font-mono">
      
      {/* Left Branding */}
      <div className="flex items-center space-x-3">
        <h1 className="text-xl font-extrabold tracking-widest text-emerald-400 font-sans uppercase">
          GREENLEDGER
        </h1>
      </div>

      {/* Center Status Indicators (Matching Design) */}
      <div className="hidden md:flex items-center space-x-8 text-slate-300">
        <div className="flex items-center space-x-2">
          <span className="text-slate-400 uppercase tracking-wider">Auditor Status:</span>
          <span className="text-emerald-400 font-bold uppercase tracking-wider flex items-center">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse mr-1.5"></span>
            ACTIVE
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-slate-400 uppercase tracking-wider">Pool:</span>
          <span className="text-emerald-400 font-bold tracking-wider">
            4.2M TCO2e
          </span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-4">
        
        {/* Network & Wallet Button */}
        {walletAddress ? (
          <div className="flex items-center space-x-2 bg-emerald-950/60 border border-emerald-500/40 rounded-md px-3 py-1.5 text-emerald-400 font-bold">
            <Wallet className="w-3.5 h-3.5 text-emerald-400" />
            <span>{shortAddress}</span>
          </div>
        ) : (
          <button
            onClick={onConnectWallet}
            disabled={isConnecting}
            className="flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-1.5 rounded-md font-extrabold text-xs tracking-wider uppercase shadow-md transition-all disabled:opacity-50"
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>{isConnecting ? 'Connecting...' : 'Connect Wallet'}</span>
          </button>
        )}

        {/* Notifications & Settings Icons */}
        <button className="p-1.5 text-slate-400 hover:text-emerald-400 transition-colors">
          <Bell className="w-4 h-4" />
        </button>

        <button className="p-1.5 text-slate-400 hover:text-emerald-400 transition-colors">
          <Settings className="w-4 h-4" />
        </button>

      </div>

    </header>
  );
}
