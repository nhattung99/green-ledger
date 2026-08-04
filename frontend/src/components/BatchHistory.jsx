import React from 'react';
import { CheckCircle2, XCircle, AlertTriangle, ExternalLink } from 'lucide-react';

export default function BatchHistory({ batches, onSelectBatch, onReVerifyBatch }) {
  const assetList = (batches || []).map((b) => ({
    batch_id: b.batch_id.startsWith('#') ? b.batch_id : `#${b.batch_id}`,
    project_name: b.project_name || 'Unnamed ESG Claim',
    claimed_co2_mass: Number(b.claimed_co2_mass || 0).toLocaleString('en-US', { minimumFractionDigits: 2 }),
    mint_date: 'ON-CHAIN',
    verdict: b.verdict === 'APPROVE' ? 'VERIFIED' : b.verdict || 'PENDING',
    rawBatch: b,
  }));

  return (
    <div className="audit-card rounded-xl border border-emerald-500/30 font-mono overflow-hidden">
      
      {/* Header Controls */}
      <div className="p-4 sm:p-5 border-b border-emerald-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#081712]">
        <h3 className="text-xs font-black tracking-widest text-slate-200 uppercase">
          ON-CHAIN VERIFIED TCO2E CERTIFICATES
        </h3>

        <div className="flex items-center space-x-2 text-[10px] font-bold">
          <span className="px-3 py-1 bg-[#05110d] border border-emerald-900/80 rounded text-slate-300 uppercase">
            STATUS: ON-CHAIN REAL STATE
          </span>
        </div>
      </div>

      {/* Certificates Table */}
      {assetList.length === 0 ? (
        <div className="p-12 text-center text-xs text-slate-400 font-mono space-y-2">
          <p className="text-slate-300 font-bold">No on-chain batch claims found.</p>
          <p className="text-[11px] text-slate-400">Click <strong>+ NEW AUDIT ENTRY</strong> to submit a claim for AI consensus verification.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#06120e] text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-emerald-900/60">
              <tr>
                <th className="py-3 px-4">ASSET_ID</th>
                <th className="py-3 px-4">PROJECT_NAME</th>
                <th className="py-3 px-4">STATE</th>
                <th className="py-3 px-4">QUANTITY</th>
                <th className="py-3 px-4">VERDICT</th>
                <th className="py-3 px-4 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-900/40 text-slate-200 font-mono">
              {assetList.map((asset, idx) => {
                const isVerified = asset.verdict === 'VERIFIED' || asset.verdict === 'APPROVE';
                const isRejected = asset.verdict === 'REJECT';

                return (
                  <tr key={idx} className="hover:bg-emerald-950/40 transition-colors">
                    
                    {/* Asset ID */}
                    <td className="py-3.5 px-4 font-bold text-slate-300">
                      {asset.batch_id}
                    </td>

                    {/* Project Name */}
                    <td className="py-3.5 px-4 font-bold text-slate-100">
                      {asset.project_name}
                    </td>

                    {/* Mint Date / State */}
                    <td className="py-3.5 px-4 text-slate-400 font-mono">
                      {asset.mint_date}
                    </td>

                    {/* Quantity */}
                    <td className="py-3.5 px-4 font-extrabold text-emerald-400">
                      {asset.claimed_co2_mass} TCO2e
                    </td>

                    {/* Status Stamp */}
                    <td className="py-3.5 px-4">
                      {isVerified ? (
                        <span className="verified-badge px-2.5 py-0.5 text-[10px] font-black tracking-widest inline-block">
                          VERIFIED
                        </span>
                      ) : isRejected ? (
                        <span className="border border-rose-500 text-rose-400 px-2.5 py-0.5 text-[10px] font-black tracking-widest inline-block">
                          REJECTED
                        </span>
                      ) : (
                        <span className="border border-amber-500 text-amber-400 px-2.5 py-0.5 text-[10px] font-black tracking-widest inline-block">
                          NEEDS_EVIDENCE
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      {asset.rawBatch && (
                        <button
                          onClick={() => onSelectBatch(asset.rawBatch)}
                          className="px-2.5 py-1 bg-[#05110d] border border-emerald-800/80 hover:border-emerald-500 text-slate-300 hover:text-emerald-400 rounded text-[10px] font-bold uppercase transition-colors"
                        >
                          Inspect
                        </button>
                      )}
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Footer */}
      <div className="p-4 border-t border-emerald-900/60 bg-[#06120e] flex items-center justify-between text-[11px] text-slate-400 font-mono">
        <div>
          SHOWING {assetList.length} ON-CHAIN VERIFIED ASSET(S)
        </div>
      </div>

    </div>
  );
}
