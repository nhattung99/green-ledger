import React from 'react';
import { Award, ShieldCheck, Activity } from 'lucide-react';

export default function TokenPortfolio({ tokenBalance }) {
  const formattedBalance = Number(tokenBalance).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div className="space-y-6 font-mono">
      
      {/* Hero Header matching design image */}
      <div className="audit-card rounded-xl p-6 sm:p-8 border border-emerald-500/30 relative overflow-hidden">
        
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          
          {/* Total Verified Balance */}
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">
              TOTAL VERIFIED BALANCE
            </span>
            <div className="flex items-baseline space-x-3">
              <span className="text-4xl sm:text-5xl font-black tracking-tight text-slate-100 font-sans">
                {formattedBalance}
              </span>
              <span className="text-xl font-bold text-emerald-400 uppercase tracking-wider">
                TCO2e
              </span>
            </div>
          </div>

          {/* Stamp Badge & Reconciliation */}
          <div className="flex flex-col items-start sm:items-end">
            <div className="certified-stamp px-4 py-1 text-sm font-black uppercase tracking-widest">
              CERTIFIED GENUINE
            </div>
            <div className="text-[11px] text-slate-400 font-mono mt-2">
              Last reconciliation: 2026.08.02-08:42:11_UTC
            </div>
          </div>

        </div>

        {/* Telemetry Line Chart Graphic (Matching Image) */}
        <div className="mt-8 pt-6 border-t border-emerald-900/60 relative">
          
          <div className="flex items-center justify-between text-xs text-emerald-400 font-bold mb-3">
            <span className="flex items-center">
              <Activity className="w-3.5 h-3.5 mr-1.5 animate-pulse" />
              BIOMASS SEQUESTRATION GROWTH
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              Active Sat-Nodes: 12 | Precision: 99.98%
            </span>
          </div>

          {/* Telemetry SVG Chart */}
          <div className="w-full h-32 relative flex items-end">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 500 100" preserveAspectRatio="none">
              
              {/* Grid Background Lines */}
              <line x1="0" y1="20" x2="500" y2="20" stroke="rgba(16, 185, 129, 0.08)" strokeDasharray="4 4" />
              <line x1="0" y1="50" x2="500" y2="50" stroke="rgba(16, 185, 129, 0.08)" strokeDasharray="4 4" />
              <line x1="0" y1="80" x2="500" y2="80" stroke="rgba(16, 185, 129, 0.08)" strokeDasharray="4 4" />

              {/* Area Gradient Fill */}
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <polygon points="0,85 100,65 200,30 300,55 400,15 500,45 500,100 0,100" fill="url(#chartGrad)" />

              {/* Glowing Line */}
              <polyline
                fill="none"
                stroke="#10b981"
                strokeWidth="2.5"
                points="0,85 100,65 200,30 300,55 400,15 500,45"
              />

              {/* Graph Node Dots */}
              <circle cx="0" cy="85" r="4" fill="#10b981" />
              <circle cx="100" cy="65" r="4" fill="#10b981" />
              <circle cx="200" cy="30" r="4" fill="#10b981" />
              <circle cx="300" cy="55" r="4" fill="#10b981" />
              <circle cx="400" cy="15" r="4" fill="#10b981" />
              <circle cx="500" cy="45" r="4" fill="#10b981" />
            </svg>
          </div>

        </div>

      </div>

    </div>
  );
}
