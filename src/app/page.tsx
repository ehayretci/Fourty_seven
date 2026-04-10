"use client";

import { useState } from 'react';
import { IdeationCanvas } from '@/components/canvas/ideation-canvas';
import { AgentDrawer } from '@/components/drawer/agent-drawer';
import { Button } from '@/components/ui/button';
import { Play, Sparkles } from 'lucide-react';
import { usePlatformStore } from '@/lib/store/use-platform-store';

export default function Home() {

  return (
    <main className="w-screen h-screen flex flex-col bg-zinc-950 text-white overflow-hidden">
      {/* Top Navbar */}
      <header className="h-14 border-b border-zinc-800 flex items-center justify-between px-6 bg-zinc-950/80 backdrop-blur-md z-10 shrink-0">
        <div className="flex items-center gap-2">
          <div className="bg-white/10 p-1.5 rounded-lg">
            <Sparkles size={18} className="text-white" />
          </div>
          <h1 className="font-bold tracking-tight">Spatial Ideation Platform</h1>
          <span className="px-2 py-0.5 ml-2 text-xs rounded-full bg-zinc-800 text-zinc-400">v2 Dynamic</span>
        </div>
        
        <div className="text-sm text-zinc-500 italic hidden sm:block">
          Double-click canvas to spawn an agent.
        </div>
      </header>

      {/* Main Canvas Area */}
      <div className="flex-1 relative">
        <IdeationCanvas />
        <AgentDrawer />
      </div>
    </main>
  );
}
