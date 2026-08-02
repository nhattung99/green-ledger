import React from 'react';
import { History, ExternalLink, CheckCircle2, XCircle, AlertTriangle, RefreshCw } from 'lucide-react';

export default function BatchHistory({ batches, onSelectBatch, onReVerifyBatch }) {
  if (!batches || batches.length === 0) return null;

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800">
      
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2.5 rounded-xl bg-slate-900 text-slate-300 border border-slate-800">
          <History className="w-5 h-5 text-emerald-400" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-100">Verification History & Registry Log</h3>
          <p className="text-xs text-slate-400">Real-time status of all submitted carbon credit batches</p>
        </div>
      </div>

      <div className="space-y-3">
        {batches.map((b) => {
          const isApproved = b.verdict === 'APPROVE';
          const isRejected = b.verdict === 'REJECT';

          return (
            <div
              key={b.batch_id}
              className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/30 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
            >
              <div className="flex items-center space-x-3">
                {isApproved ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                ) : isRejected ? (
                  <XCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                )}

                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono font-bold text-slate-400">{b.batch_id}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                      isApproved ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                      isRejected ? 'bg-rose-500/10 text-rose-400 border-rose-500/30' :
                      'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    }`}>
                      {b.verdict}
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-200 mt-0.5">{b.project_name}</h4>
                  <span className="text-xs text-slate-400">{b.claimed_co2_mass} Tonnes CO₂ Claimed</span>
                </div>
              </div>

              <div className="flex items-center space-x-2 self-end sm:self-center">
                {!isApproved && (
                  <button
                    onClick={() => onReVerifyBatch(b)}
                    className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-semibold hover:bg-amber-500/20 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Re-verify</span>
                  </button>
                )}

                <button
                  onClick={() => onSelectBatch(b)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-emerald-400 border border-slate-700 text-xs font-semibold transition-colors"
                >
                  Inspect Details
                </button>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
