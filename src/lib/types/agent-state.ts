import { z } from "zod";

export interface MarketIntelItem {
  id: string;
  source: string;
  summary: string;
  confidence: number;
}

export interface CompetitorTeardown {
  id: string;
  competitorName: string;
  strengths: string[];
  weaknesses: string[];
}

export interface UserSegment {
  id: string;
  personaName: string;
  painPoints: string[];
}

export type AgentStatus = 'idle' | 'generating' | 'draft_ready' | 'chatting' | 'confirmed' | 'error';
export type AgentType = 'scout' | 'spy' | 'spark' | 'director' | 'miner' | 'analyst' | 'pm';

export interface LogEntry {
  id: string;
  timestamp: number;
  message: string;
  agent: AgentType;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export interface AgentData {
  draft: string | null;        // The internal working draft (human-readable text, never shared)
  output: string | null;       // The confirmed output (frozen snapshot, shared with connected agents)
  instructions: string | null; // Instructions given by the user
}
