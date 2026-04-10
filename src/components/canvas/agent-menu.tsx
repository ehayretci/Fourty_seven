import React from 'react';
import { AgentType } from '../../lib/types/agent-state';
import { Radar, Eye, Sparkles, User, Database, LineChart, Briefcase } from 'lucide-react';

interface AgentMenuProps {
  x: number;
  y: number;
  onSelect: (type: AgentType) => void;
  onClose: () => void;
}

const agents: { type: AgentType, label: string, icon: React.ElementType, color: string }[] = [
  { type: 'scout', label: 'Scout Agent', icon: Radar, color: 'text-cyan-400' },
  { type: 'spy', label: 'Spy Agent', icon: Eye, color: 'text-orange-500' },
  { type: 'spark', label: 'Spark Agent', icon: Sparkles, color: 'text-yellow-400' },
  { type: 'director', label: 'Director', icon: User, color: 'text-blue-500' },
  { type: 'miner', label: 'Data Miner', icon: Database, color: 'text-emerald-500' },
  { type: 'analyst', label: 'User Analyst', icon: LineChart, color: 'text-purple-400' },
  { type: 'pm', label: 'Product Manager', icon: Briefcase, color: 'text-pink-500' },
];

export function AgentMenu({ x, y, onSelect, onClose }: AgentMenuProps) {
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} onContextMenu={(e) => { e.preventDefault(); onClose(); }} />
      <div 
        className="fixed z-50 w-56 rounded-xl border border-zinc-800 bg-zinc-950/95 backdrop-blur-xl shadow-2xl p-2 animate-in fade-in zoom-in-95 duration-100"
        style={{ left: x, top: y }}
      >
        <div className="text-xs font-semibold text-zinc-500 px-2 pb-2 mb-2 border-b border-zinc-800 uppercase tracking-wider">
          Spawn Agent
        </div>
        <div className="space-y-1">
          {agents.map((ag) => (
            <button
              key={ag.type}
              className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-zinc-800 transition-colors text-sm text-left group"
              onClick={() => onSelect(ag.type)}
            >
              <ag.icon size={16} className={`${ag.color} opacity-70 group-hover:opacity-100`} />
              <span className="text-zinc-200 group-hover:text-white">{ag.label}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
