import React from 'react';
import { CheckCircle2, XCircle, HelpCircle, ExternalLink, Coins, Shield, AlertTriangle, ArrowRight } from 'lucide-react';

export default function VerdictCard({ batch, onMintTokens, isMinting }) {
  if (!batch) return null;

  const { batch_id, project_name, claimed_co2_mass, verdict, reason, confidence, sources_checked } = batch;

  const getVerdictStyle = () => {
    switch (verdict) {
      case 'APPROVE':
        return {
          bg: 'bg-emerald-950/60 border-emerald-500/40 text-emerald-400',
          badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
          icon: <CheckCircle2 className="w-6 h-6 text-emerald-400" />,
          title: 'VERIFIED & APPROVED',
        };
      case 'REJECT':
        return {
          bg: 'bg-rose-950/60 border-rose-500/40 text-rose-400',
          badge: 'bg-rose-500/20 text-rose-400 border-rose-500/40',
          icon: <XCircle className="w-6 h-6 text-rose-400" />,
          title: 'REJECTED (GREENWASHING DETECTED)',
        };
      default:
        return {
          bg: 'bg-amber-950/60 border-amber-500/40 text-amber-400',
          badge: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
          icon: <AlertTriangle className="w-6 h-6 text-amber-400" />,
          title: 'NEEDS MORE EVIDENCE',
        };
    }
  };

  const style = getVerdictStyle();

  return (
    <div className={`glass-panel rounded-2xl p-6 sm:p-8 border ${style.bg} transition-all duration-300 shadow-xl`}>
      
      {/* Header Badge */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800/80">
        <div className="flex items-center space-x-3">
          {style.icon}
          <div>
            <div className="flex items-center space-x-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${style.badge}`}>
                {verdict}
              </span>
              <span className="text-xs text-slate-400 font-mono">ID: {batch_id}</span>
            </div>
            <h3 className="text-lg font-bold text-slate-100 mt-1">{project_name}</h3>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs text-slate-400 block font-medium">Claimed Offset</span>
          <span className="text-lg font-extrabold text-emerald-400">{claimed_co2_mass} <span className="text-xs font-normal text-slate-300">tonnes CO₂</span></span>
        </div>
      </div>

      {/* AI Rationale (GenLayer Value Prop) */}
      <div className="space-y-4 mb-6">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center">
              <Shield className="w-3.5 h-3.5 mr-1 text-emerald-400" />
              AI Validator Consensus Rationale
            </span>
            {confidence !== undefined && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-900 text-emerald-400 border border-emerald-500/30">
                Confidence: {confidence}%
              </span>
            )}
          </div>
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-200 leading-relaxed font-sans">
            {reason}
          </div>
        </div>

        {/* Checked Web Sources */}
        {sources_checked && sources_checked.length > 0 && (
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Cross-Examined Web Sources (gl.nondet.web.render)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {sources_checked.map((url, idx) => (
                <a
                  key={idx}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/90 border border-slate-800/80 hover:border-emerald-500/40 text-xs text-slate-300 hover:text-emerald-400 transition-colors group"
                >
                  <span className="truncate max-w-[200px]">{url}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Token Mint Action */}
      {verdict === 'APPROVE' && (
        <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
          <div className="text-xs text-slate-400">
            <span className="text-emerald-400 font-semibold">100% On-Chain Verified.</span> Credit Token minting enabled.
          </div>
          <button
            onClick={() => onMintTokens(batch_id, claimed_co2_mass)}
            disabled={isMinting}
            className="flex items-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 px-6 py-3 rounded-xl font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all transform active:scale-95 disabled:opacity-50"
          >
            <Coins className="w-4 h-4" />
            <span>{isMinting ? 'Minting Tokens...' : `Mint ${claimed_co2_mass} GLC Tokens`}</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </button>
        </div>
      )}

    </div>
  );
}
