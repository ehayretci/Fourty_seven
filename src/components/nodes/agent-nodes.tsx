import React from 'react';
import { BaseAgentNode } from './base-agent-node';
import { Radar, Eye } from 'lucide-react';
import { usePlatformStore } from '../../lib/store/use-platform-store';

export function ScoutNode(props: any) {
  const data = usePlatformStore(state => state.nodeData[props.id]);
  const intelCount = data?.draft ? (Array.isArray(data.draft) ? data.draft.length : 1) : 0;
  return (
    <BaseAgentNode {...props} agentType="scout" icon={Radar} colorClass="cyan-400">
       <div className="mt-2 p-2 bg-black/30 rounded border border-zinc-800 flex justify-between">
         <span>Intel Items found:</span>
         <span className="text-cyan-400 font-mono">{intelCount}</span>
       </div>
    </BaseAgentNode>
  );
}

export function SpyNode(props: any) {
  const data = usePlatformStore(state => state.nodeData[props.id]);
  const tearsCount = data?.draft ? (Array.isArray(data.draft) ? data.draft.length : 1) : 0;
  return (
    <BaseAgentNode {...props} agentType="spy" icon={Eye} colorClass="orange-500">
       <div className="mt-2 p-2 bg-black/30 rounded border border-zinc-800 flex justify-between">
         <span>Teardowns:</span>
         <span className="text-orange-500 font-mono">{tearsCount}</span>
       </div>
    </BaseAgentNode>
  );
}

export const nodeTypes = {
  scout: ScoutNode,
  spy: SpyNode,
};
