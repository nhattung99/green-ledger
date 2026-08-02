import React from 'react';
import { Leaf, ShieldCheck, Wallet, ExternalLink, Cpu } from 'lucide-react';

export default function Navbar({ walletAddress, isConnecting, onConnectWallet }) {
  const shortAddress = walletAddress
    ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
    : null;

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Branding */}
          <div className="flex items-center space-x-3">
            <div className="relative p-2.5 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/20">
              <Leaf className="h-6 w-6 stroke-[2.5]" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                  GreenLedger
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <Cpu className="w-3 h-3 mr-1" /> GenLayer AI
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">Consensus-Verified Carbon Credit dApp</p>
            </div>
          </div>

          {/* Network Status & Wallet Connect */}
          <div className="flex items-center space-x-4">
            
            {/* Studionet Network Badge */}
            <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs font-medium text-slate-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Network: <strong className="text-emerald-400 font-semibold">studionet</strong></span>
            </div>

            {/* Wallet Button */}
            {walletAddress ? (
              <div className="flex items-center space-x-2 bg-slate-900 border border-emerald-500/30 rounded-xl px-4 py-2 text-sm font-semibold text-emerald-400 shadow-sm">
                <Wallet className="w-4 h-4 text-emerald-400" />
                <span>{shortAddress}</span>
              </div>
            ) : (
              <button
                onClick={onConnectWallet}
                disabled={isConnecting}
                className="flex items-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all transform active:scale-95 disabled:opacity-50"
              >
                <Wallet className="w-4 h-4" />
                <span>{isConnecting ? 'Connecting...' : 'Connect MetaMask'}</span>
              </button>
            )}

          </div>

        </div>
      </div>
    </header>
  );
}
