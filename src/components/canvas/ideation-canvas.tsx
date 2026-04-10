"use client";

import React, { useCallback, useState } from 'react';
import { ReactFlow, Controls, Background, MiniMap, useReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { usePlatformStore } from '../../lib/store/use-platform-store';
import { nodeTypes } from '../nodes/agent-nodes';
import { edgeTypes } from './custom-edge';
import { AgentMenu } from './agent-menu';
import { AgentType } from '@/lib/types/agent-state';

function CanvasInner() {
  const nodes = usePlatformStore(state => state.nodes);
  const edges = usePlatformStore(state => state.edges);
  const onNodesChange = usePlatformStore(state => state.onNodesChange);
  const onEdgesChange = usePlatformStore(state => state.onEdgesChange);
  const onConnect = usePlatformStore(state => state.onConnect);
  const setSelectedNodeId = usePlatformStore(state => state.setSelectedNodeId);
  const addNode = usePlatformStore(state => state.addNode);

  const { screenToFlowPosition } = useReactFlow();
  const [menuState, setMenuState] = useState<{ x: number, y: number, show: boolean } | null>(null);

  const onPaneClick = useCallback(() => setSelectedNodeId(null), [setSelectedNodeId]);

  const onPaneContextMenu = useCallback((e: any) => {
     e.preventDefault();
     setMenuState({ x: e.clientX, y: e.clientY, show: true });
  }, []);

  const onPaneDoubleClick = useCallback((e: any) => {
    e.preventDefault();
    setMenuState({ x: e.clientX, y: e.clientY, show: true });
  }, []);

  const handleSpawnAgent = (type: AgentType) => {
    if (!menuState) return;
    const flowPosition = screenToFlowPosition({ x: menuState.x, y: menuState.y });
    addNode(type, flowPosition);
    setMenuState(null);
  };

  return (
    <>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onPaneClick={onPaneClick}
        onPaneContextMenu={onPaneContextMenu}
        onDoubleClick={onPaneDoubleClick}
        colorMode="dark"
        fitView
      >
        <Controls className="bg-zinc-900 border-zinc-800 fill-white" />
        <MiniMap 
           nodeColor={(node: any) => node.type === 'scout' ? '#22d3ee' : '#f97316'}
           maskColor="rgba(0,0,0,0.8)"
           className="bg-zinc-900 border-zinc-800"
        />
        <Background color="#333" gap={16} />
      </ReactFlow>
      
      {menuState?.show && (
        <AgentMenu 
          x={menuState.x} 
          y={menuState.y} 
          onSelect={handleSpawnAgent} 
          onClose={() => setMenuState(null)} 
        />
      )}
    </>
  );
}

import { ReactFlowProvider } from '@xyflow/react';

export function IdeationCanvas() {
  const [mounted, setMounted] = React.useState(false);
  
  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="w-full h-full bg-zinc-950" />;

  return (
    <div className="w-full h-full bg-zinc-950">
      <ReactFlowProvider>
        <CanvasInner />
      </ReactFlowProvider>
    </div>
  );
}
