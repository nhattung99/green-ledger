import React from 'react';
import {
  BookOpen,
  Archive,
  Cpu,
  ShieldCheck,
  History,
  Plus,
  FileText,
  HelpCircle,
  Shield
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, onOpenNewAuditModal }) {
  const navItems = [
    { id: 'master_ledger', label: 'MASTER LEDGER', icon: BookOpen },
    { id: 'evidence_vault', label: 'EVIDENCE VAULT', icon: Archive },
    { id: 'consensus_node', label: 'CONSENSUS NODE', icon: Cpu },
    { id: 'verification_flow', label: 'VERIFICATION FLOW', icon: ShieldCheck },
    { id: 'audit_history', label: 'AUDIT HISTORY', icon: History },
  ];

  return (
    <aside className="w-64 mint-sidebar border-r border-emerald-300/40 flex flex-col justify-between p-4 flex-shrink-0 min-h-[calc(100vh-53px)]">
      
      {/* Top Section */}
      <div className="space-y-6">
        
        {/* Auditor Profile Box */}
        <div className="bg-[#0b281f] text-emerald-300 p-3 rounded-lg flex items-center space-x-3 border border-emerald-700/50 shadow-sm">
          <div className="p-2 rounded bg-emerald-900/60 text-emerald-400">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold font-mono tracking-wider">AUDITOR_0821</div>
            <div className="text-[10px] text-emerald-500 uppercase tracking-widest font-mono">ECO-PROTOCOL V2.1</div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider font-mono transition-all ${
                  isActive
                    ? 'bg-[#b6edd8] text-[#033e2b] shadow-sm font-extrabold'
                    : 'text-[#1c4d3e] hover:bg-[#d6f6ea] hover:text-[#064e38]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#033e2b]' : 'text-[#2b6553]'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

      </div>

      {/* Bottom Section */}
      <div className="space-y-4 pt-6 border-t border-emerald-300/40">
        
        {/* New Audit Entry Button */}
        <button
          onClick={onOpenNewAuditModal}
          className="w-full flex items-center justify-center space-x-2 bg-[#00c875] hover:bg-[#00b067] text-slate-950 px-4 py-3 rounded-lg font-black text-xs uppercase tracking-wider shadow-md transition-all transform active:scale-98"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>NEW AUDIT ENTRY</span>
        </button>

        {/* Footer Nav */}
        <div className="space-y-2 pt-2 text-[#1c4d3e]">
          <button className="flex items-center space-x-2.5 text-xs font-bold uppercase tracking-wider font-mono hover:text-[#033e2b] transition-colors">
            <FileText className="w-4 h-4 text-[#2b6553]" />
            <span>DOCUMENTATION</span>
          </button>

          <button className="flex items-center space-x-2.5 text-xs font-bold uppercase tracking-wider font-mono hover:text-[#033e2b] transition-colors">
            <HelpCircle className="w-4 h-4 text-[#2b6553]" />
            <span>SUPPORT</span>
          </button>
        </div>

      </div>

    </aside>
  );
}
