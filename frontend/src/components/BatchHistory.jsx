import React from 'react';
import { ExternalLink, CheckCircle2, XCircle, AlertTriangle, RefreshCw } from 'lucide-react';

// Default initial assets matching the design image
const DEFAULT_VERIFIED_ASSETS = [
  {
    batch_id: '#TXN-8821-AMZ',
    project_name: 'Amazon Basin [Area 42]',
    claimed_co2_mass: '1,250.00',
    mint_date: '2023-OCT-24',
    verdict: 'VERIFIED',
    image: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=100&auto=format&fit=crop&q=80',
  },
  {
    batch_id: '#TXN-7712-SCR',
    project_name: 'Scandinavia Carbon Sink',
    claimed_co2_mass: '8,400.00',
    mint_date: '2023-OCT-19',
    verdict: 'VERIFIED',
    image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=100&auto=format&fit=crop&q=80',
  },
  {
    batch_id: '#TXN-9901-MNG',
    project_name: 'Mangrove Blue Carbon',
    claimed_co2_mass: '12,110.00',
    mint_date: '2023-OCT-02',
    verdict: 'VERIFIED',
    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=100&auto=format&fit=crop&q=80',
  },
  {
    batch_id: '#TXN-1055-SOL',
    project_name: 'Solar Offset V-Chain',
    claimed_co2_mass: '45,000.00',
    mint_date: '2023-SEP-28',
    verdict: 'VERIFIED',
    image: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=100&auto=format&fit=crop&q=80',
  },
];

export default function BatchHistory({ batches, onSelectBatch, onReVerifyBatch }) {
  // Combine user-submitted batches with default design assets
  const userMapped = (batches || []).map((b) => ({
    batch_id: b.batch_id.startsWith('#') ? b.batch_id : `#${b.batch_id}`,
    project_name: b.project_name,
    claimed_co2_mass: Number(b.claimed_co2_mass).toLocaleString('en-US', { minimumFractionDigits: 2 }),
    mint_date: '2026-AUG-02',
    verdict: b.verdict === 'APPROVE' ? 'VERIFIED' : b.verdict,
    image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=100&auto=format&fit=crop&q=80',
    rawBatch: b,
  }));

  const allAssets = [...userMapped, ...DEFAULT_VERIFIED_ASSETS];

  return (
    <div className="audit-card rounded-xl border border-emerald-500/30 font-mono overflow-hidden">
      
      {/* Header Controls */}
      <div className="p-4 sm:p-5 border-b border-emerald-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#081712]">
        <h3 className="text-xs font-black tracking-widest text-slate-200 uppercase">
          VERIFIED TCO2E CERTIFICATES
        </h3>

        <div className="flex items-center space-x-2 text-[10px] font-bold">
          <span className="px-3 py-1 bg-[#05110d] border border-emerald-900/80 rounded text-slate-300 uppercase">
            FILTER: ALL
          </span>
          <span className="px-3 py-1 bg-[#05110d] border border-emerald-900/80 rounded text-slate-300 uppercase">
            SORT: DATE_DESC
          </span>
        </div>
      </div>

      {/* Certificates Table matching design image */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#06120e] text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-emerald-900/60">
            <tr>
              <th className="py-3 px-4">ASSET_ID</th>
              <th className="py-3 px-4">ORIGIN_SOURCE</th>
              <th className="py-3 px-4">MINT_DATE</th>
              <th className="py-3 px-4">QUANTITY</th>
              <th className="py-3 px-4">STATUS</th>
              <th className="py-3 px-4 text-right">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-emerald-900/40 text-slate-200 font-mono">
            {allAssets.map((asset, idx) => {
              const isVerified = asset.verdict === 'VERIFIED' || asset.verdict === 'APPROVE';
              const isRejected = asset.verdict === 'REJECT';

              return (
                <tr key={idx} className="hover:bg-emerald-950/40 transition-colors">
                  
                  {/* Asset ID */}
                  <td className="py-3.5 px-4 font-bold text-slate-300">
                    {asset.batch_id}
                  </td>

                  {/* Origin Source with Thumbnail */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center space-x-3">
                      <img
                        src={asset.image}
                        alt={asset.project_name}
                        className="w-8 h-8 rounded object-cover border border-emerald-800/80 flex-shrink-0"
                      />
                      <span className="font-bold text-slate-100">{asset.project_name}</span>
                    </div>
                  </td>

                  {/* Mint Date */}
                  <td className="py-3.5 px-4 text-slate-400 font-mono">
                    {asset.mint_date}
                  </td>

                  {/* Quantity */}
                  <td className="py-3.5 px-4 font-extrabold text-emerald-400">
                    {asset.claimed_co2_mass}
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
                        PENDING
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

      {/* Pagination Footer matching design image */}
      <div className="p-4 border-t border-emerald-900/60 bg-[#06120e] flex items-center justify-between text-[11px] text-slate-400 font-mono">
        <div>
          SHOWING {allAssets.length} OF 1,244 VERIFIED ASSETS
        </div>

        <div className="flex items-center space-x-1 font-bold">
          <button className="px-2 py-0.5 bg-[#05110d] border border-emerald-900/80 text-slate-400 rounded hover:text-emerald-400">
            &lt;
          </button>
          <button className="px-2 py-0.5 bg-emerald-500 text-slate-950 font-black rounded">
            1
          </button>
          <button className="px-2 py-0.5 bg-[#05110d] border border-emerald-900/80 text-slate-400 rounded hover:text-emerald-400">
            2
          </button>
          <button className="px-2 py-0.5 bg-[#05110d] border border-emerald-900/80 text-slate-400 rounded hover:text-emerald-400">
            3
          </button>
          <button className="px-2 py-0.5 bg-[#05110d] border border-emerald-900/80 text-slate-400 rounded hover:text-emerald-400">
            &gt;
          </button>
        </div>
      </div>

    </div>
  );
}
