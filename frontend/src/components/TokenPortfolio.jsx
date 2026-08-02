import React from 'react';
import { Coins, Leaf, ShieldCheck, Award } from 'lucide-react';

export default function TokenPortfolio({ tokenBalance, mintedBatchesCount }) {
  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800 relative overflow-hidden">
      
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100">GreenLedger Credit Portfolio</h3>
            <p className="text-xs text-slate-400">Consensus-Verified Carbon Offsets</p>
          </div>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-900 text-teal-400 border border-teal-500/30">
          CreditToken
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        {/* Token Balance */}
        <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center space-x-4">
          <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-400">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Total GLC Token Balance</span>
            <span className="text-2xl font-black bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              {tokenBalance} <span className="text-sm font-bold text-slate-400">GLC</span>
            </span>
          </div>
        </div>

        {/* Verified CO2 Offset */}
        <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center space-x-4">
          <div className="p-3 rounded-lg bg-teal-500/10 text-teal-400">
            <Leaf className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Verified CO₂ Offset</span>
            <span className="text-2xl font-black text-slate-100">
              {tokenBalance} <span className="text-sm font-bold text-slate-400">Tonnes</span>
            </span>
          </div>
        </div>

      </div>

      {/* Proof Banner */}
      <div className="mt-4 p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/20 flex items-center space-x-2 text-xs text-emerald-300">
        <Award className="w-4 h-4 text-emerald-400 flex-shrink-0" />
        <span>Every GLC token is backed by 2+ public web sources verified on <strong>GenLayer studionet</strong>.</span>
      </div>

    </div>
  );
}
