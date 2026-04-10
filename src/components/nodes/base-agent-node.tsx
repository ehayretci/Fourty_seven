import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { usePlatformStore } from '../../lib/store/use-platform-store';
import { Badge } from '../ui/badge';
import { Loader2 } from 'lucide-react';

export function BaseAgentNode({ id, data, agentType, icon: Icon, colorClass, children }: any) {
  const status = usePlatformStore(state => state.nodeStatuses[id]) || 'idle';
  const setSelectedNodeId = usePlatformStore(state => state.setSelectedNodeId);
  const selectedNodeId = usePlatformStore(state => state.selectedNodeId);
  
  const isSelected = selectedNodeId === id;
  const isGenerating = status === 'generating';
  const isDraftReady = status === 'draft_ready';
  const isConfirmed = status === 'confirmed';

  const renderShadow = () => {
    if (isGenerating) return `0 0 15px var(--tw-color-${colorClass}, currentColor)`;
    if (isConfirmed) return `0 0 20px #22c55e`;
    return 'none';
  };

  const getBorderColorClass = () => {
    if (isConfirmed) return 'border-green-500/80';
    if (isGenerating) return `border-${colorClass}/50`;
    return 'border-zinc-800';
  };

  return (
    <div 
      className={`relative w-64 rounded-xl border bg-black/40 backdrop-blur-md p-4 text-white shadow-xl transition-all cursor-pointer 
        ${isSelected ? 'ring-2 ring-white' : ''} 
        ${getBorderColorClass()}
      `}
      style={{ boxShadow: renderShadow() }}
      onClick={() => setSelectedNodeId(id)}
    >
      <Handle 
        type="target" 
        position={Position.Left} 
        className="!w-3 !h-3 !border-0 !bg-white shadow-[0_0_8px_white]" 
        style={{ left: -6 }}
      />
      
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg bg-${colorClass}/10 text-${colorClass}`}>
            <Icon size={18} />
          </div>
          <span className="font-semibold tracking-tight">{data.label}</span>
        </div>
        
        {isConfirmed ? (
          <Badge className="bg-green-600">Confirmed</Badge>
        ) : isDraftReady ? (
          <Badge variant="secondary" className="animate-pulse">Needs Review</Badge>
        ) : isGenerating ? (
           <Loader2 size={16} className={`animate-spin text-${colorClass}`} />
        ) : (
          <div className="w-2 h-2 rounded-full bg-zinc-600" />
        )}
      </div>

      <div className="text-sm text-zinc-400">
        {children}
      </div>

      <Handle 
        type="source" 
        position={Position.Right} 
        className={`!w-3 !h-3 !border-0 transition-all ${isConfirmed ? `!bg-${colorClass} shadow-[0_0_10px_var(--tw-color-${colorClass},currentColor)]` : '!bg-zinc-700'}`} 
        style={{ right: -6 }}
      />
    </div>
  );
}
