import { create } from 'zustand';
import { AgentStatus, LogEntry, AgentType, ChatMessage, AgentData } from '../types/agent-state';
import { Node, Edge, Connection, applyNodeChanges, applyEdgeChanges, NodeChange, EdgeChange, addEdge } from '@xyflow/react';

interface PlatformStore {
  // Canvas State
  nodes: Node[];
  edges: Edge[];
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (type: AgentType, position: { x: number, y: number }) => void;
  
  // App State
  nodeStatuses: Record<string, AgentStatus>;
  nodeData: Record<string, AgentData>;
  nodeMessages: Record<string, ChatMessage[]>;
  logs: Record<string, LogEntry[]>;
  selectedNodeId: string | null;
  
  // Actions
  setSelectedNodeId: (id: string | null) => void;
  updateNodeStatus: (nodeId: string, status: AgentStatus) => void;
  updateNodeData: (nodeId: string, data: Partial<AgentData>) => void;
  appendMessage: (nodeId: string, message: ChatMessage) => void;
  appendLog: (nodeId: string, log: LogEntry) => void;
}

export const usePlatformStore = create<PlatformStore>((set, get) => ({
  nodes: [],
  edges: [],
  onNodesChange: (changes) => set({ nodes: applyNodeChanges(changes, get().nodes) }),
  onEdgesChange: (changes) => set({ edges: applyEdgeChanges(changes, get().edges) }),
  onConnect: (connection) => set({ edges: addEdge({ ...connection, type: 'animated' }, get().edges) }),
  
  addNode: (type, position) => {
    const id = `${type}-${Math.random().toString(36).substring(7)}`;
    const labelMapping: Record<string, string> = {
      scout: 'Scout Agent', spy: 'Spy Agent', spark: 'Spark', director: 'Director',
      miner: 'Data Miner', analyst: 'User Analyst', pm: 'Product Manager'
    };
    
    const newNode: Node = {
      id,
      type,
      position,
      data: { label: labelMapping[type] || type }
    };

    set((state) => ({
      nodes: [...state.nodes, newNode],
      nodeStatuses: { ...state.nodeStatuses, [id]: 'idle' },
      nodeData: { ...state.nodeData, [id]: { draft: null, output: null } },
      nodeMessages: { ...state.nodeMessages, [id]: [] },
      logs: { ...state.logs, [id]: [] }
    }));
  },
  
  nodeStatuses: {},
  nodeData: {},
  nodeMessages: {},
  logs: {},
  selectedNodeId: null,
  
  setSelectedNodeId: (id) => set({ selectedNodeId: id }),
  updateNodeStatus: (nodeId, status) => set((state) => ({ 
    nodeStatuses: { ...state.nodeStatuses, [nodeId]: status } 
  })),
  updateNodeData: (nodeId, data) => set((state) => ({
    nodeData: { ...state.nodeData, [nodeId]: { ...(state.nodeData[nodeId] || { draft: null }), ...data } }
  })),
  appendMessage: (nodeId, message) => set((state) => ({
    nodeMessages: { ...state.nodeMessages, [nodeId]: [...(state.nodeMessages[nodeId] || []), message] }
  })),
  appendLog: (nodeId, log) => set((state) => ({
    logs: { ...state.logs, [nodeId]: [...(state.logs[nodeId] || []), log] }
  })),
}));
