import React, { useState } from 'react';
import { Send, FileText, Globe, Scale, AlertCircle, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

export default function IssuerForm({ onSubmitBatch, isSubmitting, consensusStep }) {
  const [batchId, setBatchId] = useState(`BATCH-2026-${Math.floor(100 + Math.random() * 900)}`);
  const [projectName, setProjectName] = useState('Amazon Reforestation & Solar Offset Project');
  const [claimedCo2Mass, setClaimedCo2Mass] = useState(500);
  const [certUrl, setCertUrl] = useState('https://verra.org/registry/project-9821');
  const [reportUrl, setReportUrl] = useState('https://climate.gov/audit/reports/2026-amazon-offset.pdf');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!batchId || !projectName || !claimedCo2Mass || !certUrl || !reportUrl) return;
    onSubmitBatch({
      batchId,
      projectName,
      claimedCo2Mass: Number(claimedCo2Mass),
      certUrl,
      reportUrl,
    });
  };

  return (
    <div className="glass-panel rounded-2xl p-6 sm:p-8 relative overflow-hidden border border-slate-800">
      
      {/* Background Subtle Accent */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">Submit Carbon Credit Claim</h2>
            <p className="text-xs text-slate-400">GenLayer Intelligent Contract will cross-verify multi-source web credentials</p>
          </div>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-900 text-slate-400 border border-slate-800">
          VerificationRegistry
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Batch ID */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Batch Identifier
            </label>
            <input
              type="text"
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              disabled={isSubmitting}
              className="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition-colors"
              required
            />
          </div>

          {/* Claimed CO2 Mass */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Claimed CO2 Mass (Tonnes)
            </label>
            <input
              type="number"
              value={claimedCo2Mass}
              onChange={(e) => setClaimedCo2Mass(e.target.value)}
              disabled={isSubmitting}
              min="1"
              max="1000000"
              className="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition-colors"
              required
            />
          </div>

        </div>

        {/* Project Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            ESG Project Name & Description
          </label>
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            disabled={isSubmitting}
            className="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition-colors"
            required
          />
        </div>

        {/* Cert URL */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Primary Certification URL (Source 1)
          </label>
          <div className="relative">
            <Globe className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type="url"
              value={certUrl}
              onChange={(e) => setCertUrl(e.target.value)}
              disabled={isSubmitting}
              className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition-colors"
              placeholder="https://registry-cert.org/id"
              required
            />
          </div>
        </div>

        {/* Report URL */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Independent Report / Audit URL (Source 2)
          </label>
          <div className="relative">
            <FileText className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type="url"
              value={reportUrl}
              onChange={(e) => setReportUrl(e.target.value)}
              disabled={isSubmitting}
              className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition-colors"
              placeholder="https://independent-audit.gov/report"
              required
            />
          </div>
        </div>

        {/* Loading / Consensus State Indicator */}
        {isSubmitting && (
          <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/40 text-slate-200 text-xs space-y-3 animate-pulse">
            <div className="flex items-center space-x-3 text-emerald-400 font-semibold">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
              <span>GenLayer AI Validators Reaching Consensus...</span>
            </div>
            <div className="space-y-1.5 pl-7 text-slate-400 text-xs">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>1. Intelligent Contract fetching web evidence via <code>gl.nondet.web.render</code></span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>2. AI Validator cross-examining project claim against public sources</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 text-amber-400" />
                <span>3. Evaluating verdict, confidence rating & Optimistic Democracy vote</span>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-emerald-500/20 transition-all transform active:scale-98 disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Verifying On-Chain...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Submit Batch for AI Verification</span>
            </>
          )}
        </button>

      </form>
    </div>
  );
}
