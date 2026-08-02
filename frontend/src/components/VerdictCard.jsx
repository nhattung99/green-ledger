import React from 'react';
import { CheckCircle2, XCircle, AlertTriangle, ExternalLink, Coins, Shield, ArrowRight } from 'lucide-react';

export default function VerdictCard({ batch, onMintTokens, isMinting }) {
  if (!batch) return null;

  const { batch_id, project_name, claimed_co2_mass, verdict, reason, confidence, sources_checked } = batch;

  const getVerdictStyle = () => {
    switch (verdict) {
      case 'APPROVE':
        return {
          bg: 'bg-[#081813] border-emerald-500/40 text-emerald-400',
          badge: 'certified-stamp text-xs font-black uppercase px-3 py-1',
          icon: <CheckCircle2 className="w-6 h-6 text-emerald-400" />,
          title: 'CERTIFIED GENUINE',
        };
      case 'REJECT':
        return {
          bg: 'bg-rose-950/60 border-rose-500/40 text-rose-400',
          badge: 'border border-rose-500 text-rose-400 text-xs font-black uppercase px-3 py-1',
          icon: <XCircle className="w-6 h-6 text-rose-400" />,
          title: 'REJECTED (GREENWASHING DETECTED)',
        };
      default:
        return {
          bg: 'bg-amber-950/60 border-amber-500/40 text-amber-400',
          badge: 'border border-amber-500 text-amber-400 text-xs font-black uppercase px-3 py-1',
          icon: <AlertTriangle className="w-6 h-6 text-amber-400" />,
          title: 'NEEDS MORE EVIDENCE',
        };
    }
  };

  const style = getVerdictStyle();

  return (
    <div className={`audit-card rounded-xl p-6 border ${style.bg} transition-all duration-300 font-mono relative overflow-hidden`}>
      
      {/* Stamp / Title Header */}
      <div className="flex items-start justify-between mb-6 pb-4 border-b border-emerald-900/60">
        <div className="flex items-center space-x-3">
          {style.icon}
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs text-slate-400 font-bold">ASSET_ID:</span>
              <span className="text-xs font-extrabold text-emerald-400">{batch_id}</span>
            </div>
            <h3 className="text-base font-extrabold text-slate-100 mt-1">{project_name}</h3>
          </div>
        </div>

        {/* Certified Genuine Stamp */}
        <div className="text-right flex flex-col items-end">
          <div className={style.badge}>
            {style.title}
          </div>
          <span className="text-[10px] text-slate-400 mt-1">Reconciliation: 2026.08.02_UTC</span>
        </div>
      </div>

      {/* AI Consensus Rationale */}
      <div className="space-y-4 mb-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center">
              <Shield className="w-3.5 h-3.5 mr-1 text-emerald-400" />
              AI Validator Consensus Rationale
            </span>
            {confidence !== undefined && (
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#05110d] text-emerald-400 border border-emerald-500/30">
                Precision: {confidence}%
              </span>
            )}
          </div>
          <div className="p-4 rounded-lg bg-[#05110d] border border-emerald-900/60 text-xs text-slate-200 leading-relaxed">
            {reason}
          </div>
        </div>

        {/* Checked Web Sources */}
        {sources_checked && sources_checked.length > 0 && (
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Verifiable Evidence Telemetry (gl.nondet.web.render)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {sources_checked.map((url, idx) => (
                <a
                  key={idx}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-2.5 rounded-lg bg-[#05110d] border border-emerald-900/60 hover:border-emerald-500/50 text-xs text-slate-300 hover:text-emerald-400 transition-colors group"
                >
                  <span className="truncate max-w-[200px]">{url}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mint Tokens Action */}
      {verdict === 'APPROVE' && (
        <div className="pt-4 border-t border-emerald-900/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="text-xs text-slate-400">
            <span className="text-emerald-400 font-bold">100% Cryptographically Verified.</span> Token minting active.
          </div>
          <button
            onClick={() => onMintTokens(batch_id, claimed_co2_mass)}
            disabled={isMinting}
            className="flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-5 py-2.5 rounded-lg font-black text-xs uppercase tracking-wider shadow-md transition-all disabled:opacity-50"
          >
            <Coins className="w-4 h-4" />
            <span>{isMinting ? 'MINTING TOKENS...' : `MINT ${claimed_co2_mass} TCO2e TOKENS`}</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </button>
        </div>
      )}

    </div>
  );
}
