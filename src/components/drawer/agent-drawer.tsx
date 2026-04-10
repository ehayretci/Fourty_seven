import React, { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Send, Play, RefreshCw, ArrowUpCircle, MessageSquare, FileText, CheckCircle } from 'lucide-react';
import { usePlatformStore } from '../../lib/store/use-platform-store';
import { useShallow } from 'zustand/react/shallow';
import { ChatMessage } from '../../lib/types/agent-state';

const DEFAULT_DATA = { draft: null, output: null, instructions: null };
const DEFAULT_MESSAGES: ChatMessage[] = [];

export function AgentDrawer() {
  const selectedNodeId = usePlatformStore(state => state.selectedNodeId);
  const setSelectedNodeId = usePlatformStore(state => state.setSelectedNodeId);

  const { status, nodeData, messages } = usePlatformStore(useShallow(state => {
    const id = state.selectedNodeId;
    if (!id) return { status: 'idle', nodeData: DEFAULT_DATA, messages: DEFAULT_MESSAGES };
    return {
      status: state.nodeStatuses[id] || 'idle',
      nodeData: state.nodeData[id] || DEFAULT_DATA,
      messages: state.nodeMessages[id] || DEFAULT_MESSAGES
    };
  }));
  
  const updateNodeStatus = usePlatformStore(state => state.updateNodeStatus);
  const updateNodeData = usePlatformStore(state => state.updateNodeData);
  const appendMessage = usePlatformStore(state => state.appendMessage);
  
  const nodes = usePlatformStore(state => state.nodes);
  const edges = usePlatformStore(state => state.edges);

  const [chatInput, setChatInput] = useState('');
  const [instructionInput, setInstructionInput] = useState('');
  const [mounted, setMounted] = useState(false);
  const scrollEndRef = React.useRef<HTMLDivElement>(null);
  
  React.useEffect(() => setMounted(true), []);

  // Auto-scroll to bottom when new messages arrive
  React.useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!mounted) return null;
  if (!selectedNodeId) return null;
  const node = nodes.find(n => n.id === selectedNodeId);

  // Gather confirmed outputs from upstream agents (not drafts!)
  const getUpstreamOutputs = () => {
    const myEdges = edges.filter(e => e.target === selectedNodeId);
    return myEdges.map(e => {
        const sourceNode = nodes.find(n => n.id === e.source);
        const sourceStatus = usePlatformStore.getState().nodeStatuses[e.source];
        if (sourceStatus === 'confirmed') {
            return { id: e.source, type: sourceNode?.type, data: usePlatformStore.getState().nodeData[e.source]?.output };
        }
        return null;
    }).filter(d => d !== null);
  };

  const handleGenerate = async (overrideInstructions?: string) => {
    updateNodeStatus(selectedNodeId, 'generating');
    const preData = getUpstreamOutputs();
    const activeInstructions = overrideInstructions || nodeData.instructions;

    appendMessage(selectedNodeId, {
      id: Math.random().toString(),
      role: 'user',
      content: activeInstructions || '(Initial draft request)'
    });

    try {
      const res = await fetch('/api/agent-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: node?.type, inputs: preData, instructions: activeInstructions })
      });
      const data = await res.json();
      
      updateNodeData(selectedNodeId, { draft: data.draft });
      updateNodeStatus(selectedNodeId, 'draft_ready');

      appendMessage(selectedNodeId, {
        id: Math.random().toString(),
        role: 'assistant',
        content: `I've generated an initial draft based on your instructions. Check the Draft tab to review it, or send me follow-up instructions here to refine it.`
      });
    } catch(e) {
      console.error(e);
      updateNodeStatus(selectedNodeId, 'error');
    }
  };

  const handleSendChat = async () => {
    if (!chatInput.trim()) return;
    
    const userMsg: ChatMessage = { id: Math.random().toString(), role: 'user', content: chatInput };
    appendMessage(selectedNodeId, userMsg);
    setChatInput('');
    updateNodeStatus(selectedNodeId, 'chatting');

    try {
      const res = await fetch('/api/agent-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          type: node?.type,
          draft: nodeData.draft,
          messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content }))
        })
      });
      const data = await res.json();
      
      if (data.newDraft) {
        updateNodeData(selectedNodeId, { draft: data.newDraft });
      }
      
      appendMessage(selectedNodeId, {
        id: Math.random().toString(),
        role: 'assistant',
        content: data.response
      });

      updateNodeStatus(selectedNodeId, 'draft_ready');
    } catch(e) {
      console.error(e);
      updateNodeStatus(selectedNodeId, 'error');
    }
  };

  const handleConfirmOutput = () => {
    // Snapshot the current draft into the output
    updateNodeData(selectedNodeId, { output: nodeData.draft });
    updateNodeStatus(selectedNodeId, 'confirmed');
  };

  const handleUpdateOutput = () => {
    // Update the output with the latest version of the draft
    updateNodeData(selectedNodeId, { output: nodeData.draft });
  };

  const hasOutput = !!nodeData.output;
  const hasDraft = !!nodeData.draft;
  const isIdle = status === 'idle';
  const draftChanged = hasDraft && hasOutput && nodeData.draft !== nodeData.output;

  return (
    <Sheet open={!!selectedNodeId} onOpenChange={(open) => !open && setSelectedNodeId(null)}>
      <SheetContent className="w-[450px] sm:max-w-[450px] bg-zinc-950/95 border-l border-zinc-800 text-white p-0 flex flex-col backdrop-blur-xl">
        <SheetHeader className="p-5 border-b border-zinc-800">
          <SheetTitle className="text-white flex items-center justify-between">
            <span className="capitalize">{node?.data?.label as string}</span>
            <Badge variant={status === 'error' ? 'destructive' : status === 'confirmed' ? 'default' : 'secondary'} className={status === 'confirmed' ? 'bg-green-600' : ''}>
              {status.replace('_', ' ')}
            </Badge>
          </SheetTitle>
        </SheetHeader>

        <Tabs defaultValue="instructions" className="flex-1 flex flex-col min-h-0">
          <TabsList className="mx-5 mt-4 bg-zinc-900 border-zinc-800">
            <TabsTrigger value="instructions" className="gap-1.5">
              <MessageSquare size={14} />
              Instructions
            </TabsTrigger>
            <TabsTrigger value="draft" className="gap-1.5">
              <FileText size={14} />
              Draft
              {hasDraft && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 ml-1" />}
            </TabsTrigger>
            <TabsTrigger value="output" className="gap-1.5">
              <CheckCircle size={14} />
              Output
              {hasOutput && <span className="w-1.5 h-1.5 rounded-full bg-green-400 ml-1" />}
            </TabsTrigger>
          </TabsList>

          {/* ==================== INSTRUCTIONS TAB ==================== */}
          <TabsContent value="instructions" className="flex-1 min-h-0 mt-4 outline-none flex flex-col overflow-hidden">
            <ScrollArea className="flex-1 min-h-0 px-5">
               <div className="space-y-4 pb-5">
                 {/* Initial instruction input (only when idle) */}
                 {isIdle && (
                   <div className="space-y-4 bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
                     <div>
                       <h3 className="font-medium text-white mb-1">Agent Instructions</h3>
                       <p className="text-xs text-zinc-400 mb-3">Provide instructions for this agent. This is the starting point for draft generation.</p>
                     </div>
                     <Textarea 
                       className="bg-black/50 border-zinc-800 focus-visible:ring-1 focus-visible:ring-zinc-700 min-h-[120px] text-zinc-200 text-sm max-h-40"
                       placeholder="E.g., Focus on Gen Z users in the European market..."
                       value={instructionInput}
                       onChange={e => setInstructionInput(e.target.value)}
                     />
                     <Button 
                       onClick={() => {
                         updateNodeData(selectedNodeId, { instructions: instructionInput });
                         handleGenerate(instructionInput);
                       }}
                       disabled={!instructionInput.trim()}
                       className="w-full bg-white text-black hover:bg-zinc-200"
                     >
                       <Play size={16} className="mr-2" />
                       Generate Draft
                     </Button>
                   </div>
                 )}

                 {/* Chat history (after first generation) */}
                 {!isIdle && (
                   <>
                     {messages.map((m) => (
                       <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                         <div className={`p-3 rounded-lg max-w-[85%] text-sm ${m.role === 'user' ? 'bg-zinc-800 text-white' : 'bg-black/50 text-zinc-300 border border-zinc-800'}`}>
                            {m.content}
                         </div>
                       </div>
                     ))}
                     {status === 'chatting' && (
                        <div className="flex justify-start">
                            <div className="p-3 rounded-lg bg-black/50 text-zinc-500 border border-zinc-800 italic text-sm">
                                Agent is thinking...
                            </div>
                        </div>
                     )}
                     {status === 'generating' && (
                        <div className="flex justify-start">
                            <div className="p-3 rounded-lg bg-black/50 text-zinc-500 border border-zinc-800 italic text-sm">
                                Generating draft...
                            </div>
                        </div>
                     )}
                   </>
                 )}

                 {status === 'error' && (
                   <div className="text-red-500 text-sm text-center italic py-4">Failed to generate. Check API key and server logs.</div>
                 )}
                 <div ref={scrollEndRef} />
               </div>
            </ScrollArea>

            {/* Chat input (after first generation) */}
            {!isIdle && (
              <div className="p-5 bg-zinc-950/50 border-t border-zinc-800/50 backdrop-blur-md space-y-3">
                 <div className="relative">
                   <Input 
                     className="bg-zinc-900 border-zinc-800 pr-10 focus-visible:ring-1 focus-visible:ring-zinc-700 h-11" 
                     placeholder="Give follow-up instructions to refine the draft..." 
                     value={chatInput}
                     onChange={e => setChatInput(e.target.value)}
                     onKeyDown={e => e.key === 'Enter' && handleSendChat()}
                     disabled={status === 'generating' || status === 'chatting'}
                   />
                   <Button 
                     size="icon" 
                     variant="ghost" 
                     className="absolute right-0 top-0 h-11 w-11 text-zinc-400 hover:text-white"
                     onClick={handleSendChat}
                     disabled={status === 'generating' || status === 'chatting'}
                   >
                     <Send size={16} />
                   </Button>
                 </div>
                 <Button 
                    onClick={() => handleGenerate()} 
                    disabled={status === 'generating'} 
                    variant="outline"
                    className="w-full border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-900"
                 >
                   <RefreshCw size={14} className="mr-2" />
                   Regenerate from Scratch
                 </Button>
              </div>
            )}
          </TabsContent>

          {/* ==================== DRAFT TAB ==================== */}
          <TabsContent value="draft" className="flex-1 min-h-0 mt-4 outline-none flex flex-col overflow-hidden">
            <ScrollArea className="flex-1 min-h-0 px-5 pb-5">
              <div className="space-y-4">
                {!hasDraft ? (
                  <div className="text-zinc-500 text-sm text-center italic py-10">
                    No draft yet. Go to the Instructions tab to generate one.
                  </div>
                ) : (
                  <>
                    {draftChanged && (
                      <div className="flex items-center gap-2 text-xs text-amber-400 bg-amber-400/10 px-3 py-2 rounded-lg border border-amber-400/20">
                        <ArrowUpCircle size={14} />
                        Draft has been updated since the last output. Click "Update Output" in the Output tab to sync.
                      </div>
                    )}
                    <div className="text-sm text-zinc-300 bg-black/50 p-5 rounded-xl border border-zinc-800 whitespace-pre-wrap leading-relaxed">
                      {nodeData.draft}
                    </div>
                  </>
                )}
              </div>
            </ScrollArea>

            {/* Confirm Output button */}
            {hasDraft && !hasOutput && (
              <div className="p-5 border-t border-zinc-800/50">
                <Button 
                  onClick={handleConfirmOutput} 
                  disabled={status === 'generating' || status === 'chatting'}
                  className="w-full bg-green-600 hover:bg-green-500 text-white"
                >
                  <CheckCircle size={16} className="mr-2" />
                  Confirm & Create Output
                </Button>
              </div>
            )}
          </TabsContent>

          {/* ==================== OUTPUT TAB ==================== */}
          <TabsContent value="output" className="flex-1 min-h-0 mt-4 outline-none flex flex-col overflow-hidden">
            <ScrollArea className="flex-1 min-h-0 px-5 pb-5">
              <div className="space-y-4">
                {!hasOutput ? (
                  <div className="text-zinc-500 text-sm text-center italic py-10">
                    No output yet. Generate and review a draft first, then confirm it to create the output.
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 text-xs text-green-400 bg-green-400/10 px-3 py-2 rounded-lg border border-green-400/20">
                      <CheckCircle size={14} />
                      This output is shared with all connected downstream agents.
                    </div>
                    <div className="text-sm text-zinc-300 bg-black/50 p-5 rounded-xl border border-green-900/30 whitespace-pre-wrap leading-relaxed">
                      {nodeData.output}
                    </div>
                  </>
                )}
              </div>
            </ScrollArea>

            {/* Update Output button (when draft has changed since last output) */}
            {hasOutput && draftChanged && (
              <div className="p-5 border-t border-zinc-800/50">
                <Button 
                  onClick={handleUpdateOutput} 
                  className="w-full bg-amber-600 hover:bg-amber-500 text-white"
                >
                  <ArrowUpCircle size={16} className="mr-2" />
                  Update Output with Latest Draft
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}
