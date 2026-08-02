import React, { useState } from 'react';
import { Send, FileText, Globe, Loader2, Sparkles, CheckCircle2, Shield } from 'lucide-react';

export default function IssuerForm({ onSubmitBatch, isSubmitting, onCloseModal }) {
  const [batchId, setBatchId] = useState(`TXN-8821-AMZ`);
  const [projectName, setProjectName] = useState('Amazon Basin [Area 42]');
  const [claimedCo2Mass, setClaimedCo2Mass] = useState(1250);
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
    <div className="audit-card rounded-xl p-6 sm:p-8 border border-emerald-500/30 text-slate-200">
      
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-emerald-900/60">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100 uppercase tracking-widest font-mono">
              INITIATE NEW AUDIT ENTRY
            </h2>
            <p className="text-xs text-slate-400 font-mono">GenLayer Consensus Network • Autonomous Multi-Source Verification</p>
          </div>
        </div>

        {onCloseModal && (
          <button
            onClick={onCloseModal}
            className="text-slate-400 hover:text-emerald-400 text-xs uppercase tracking-wider font-bold"
          >
            [Close]
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 font-mono text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Batch ID */}
          <div>
            <label className="block font-bold text-slate-300 uppercase tracking-wider mb-2">
              ASSET / BATCH ID
            </label>
            <input
              type="text"
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              disabled={isSubmitting}
              className="w-full bg-[#05110d] border border-emerald-900/80 focus:border-emerald-500 rounded-lg px-4 py-2.5 text-slate-100 font-bold focus:outline-none transition-colors"
              required
            />
          </div>

          {/* Claimed CO2 Mass */}
          <div>
            <label className="block font-bold text-slate-300 uppercase tracking-wider mb-2">
              QUANTITY (TCO2e)
            </label>
            <input
              type="number"
              value={claimedCo2Mass}
              onChange={(e) => setClaimedCo2Mass(e.target.value)}
              disabled={isSubmitting}
              min="1"
              max="1000000"
              className="w-full bg-[#05110d] border border-emerald-900/80 focus:border-emerald-500 rounded-lg px-4 py-2.5 text-emerald-400 font-extrabold focus:outline-none transition-colors"
              required
            />
          </div>

        </div>

        {/* Project Name */}
        <div>
          <label className="block font-bold text-slate-300 uppercase tracking-wider mb-2">
            ORIGIN SOURCE & PROJECT NAME
          </label>
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            disabled={isSubmitting}
            className="w-full bg-[#05110d] border border-emerald-900/80 focus:border-emerald-500 rounded-lg px-4 py-2.5 text-slate-100 font-bold focus:outline-none transition-colors"
            required
          />
        </div>

        {/* Cert URL */}
        <div>
          <label className="block font-bold text-slate-300 uppercase tracking-wider mb-2">
            PRIMARY CERTIFICATION EVIDENCE (SOURCE 1)
          </label>
          <div className="relative">
            <Globe className="w-4 h-4 text-emerald-500/70 absolute left-3 top-2.5" />
            <input
              type="url"
              value={certUrl}
              onChange={(e) => setCertUrl(e.target.value)}
              disabled={isSubmitting}
              className="w-full bg-[#05110d] border border-emerald-900/80 focus:border-emerald-500 rounded-lg pl-9 pr-4 py-2.5 text-slate-200 focus:outline-none transition-colors"
              placeholder="https://verra.org/registry/project-9821"
              required
            />
          </div>
        </div>

        {/* Report URL */}
        <div>
          <label className="block font-bold text-slate-300 uppercase tracking-wider mb-2">
            INDEPENDENT TELEMETRY / AUDIT EVIDENCE (SOURCE 2)
          </label>
          <div className="relative">
            <FileText className="w-4 h-4 text-emerald-500/70 absolute left-3 top-2.5" />
            <input
              type="url"
              value={reportUrl}
              onChange={(e) => setReportUrl(e.target.value)}
              disabled={isSubmitting}
              className="w-full bg-[#05110d] border border-emerald-900/80 focus:border-emerald-500 rounded-lg pl-9 pr-4 py-2.5 text-slate-200 focus:outline-none transition-colors"
              placeholder="https://climate.gov/audit/reports/2026-amazon-offset.pdf"
              required
            />
          </div>
        </div>

        {/* Consensus Loading Indicator */}
        {isSubmitting && (
          <div className="p-4 rounded-lg bg-[#05110d] border border-emerald-500/40 text-xs space-y-3 animate-pulse">
            <div className="flex items-center space-x-3 text-emerald-400 font-bold">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>AI VALIDATORS EXECUTING OPTIMISTIC DEMOCRACY...</span>
            </div>
            <div className="space-y-1.5 pl-7 text-slate-400 text-[11px]">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>1. Fetching web source 1 & 2 via <code>gl.nondet.web.render</code></span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>2. AI validator cross-examining telemetry data against claim</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                <span>3. Evaluating verdict, confidence rating & consensus threshold</span>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-3 px-6 rounded-lg uppercase tracking-wider text-xs shadow-md transition-all disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>VERIFYING ON-CHAIN...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>SUBMIT CLAIM FOR CONSENSUS VERIFICATION</span>
            </>
          )}
        </button>

      </form>
    </div>
  );
}
