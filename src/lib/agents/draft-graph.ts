import { StateGraph, START, END, Annotation } from "@langchain/langgraph";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

export const GraphState = Annotation.Root({
  type: Annotation<string>(),
  context: Annotation<any[]>(),
  instructions: Annotation<string>(),
  draft: Annotation<string>(),
});

const getModel = () => new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  maxOutputTokens: 2048,
  temperature: 0.7,
  apiKey: process.env.GOOGLE_API_KEY,
  maxRetries: 3,
});

// ----------------------------------------------------
// 1. SPECIFIC AGENT NODES
// ----------------------------------------------------

async function scoutNode(state: typeof GraphState.State) {
  const model = getModel();
  const { context, instructions } = state;
  
  let contextStr = context && context.length > 0 
    ? `Here is data from previously connected agents:\n${context.map((c: any) => `- [${c.type || 'agent'}]: ${typeof c.data === 'object' ? JSON.stringify(c.data) : c.data}`).join('\n')}` 
    : `No prior data from other agents.`;
  let instructionStr = instructions ? `USER INSTRUCTIONS: ${instructions}\n` : '';

  const prompt = `${instructionStr}${contextStr}
You are an elite Market Research Scout. Your job is to identify current market trends, emerging gaps, and adoption patterns.
Write a clear, well-structured analysis in plain text. Use headings and bullet points for readability.
Do NOT output JSON. Write naturally as a professional analyst would.`;
  
  const result = await model.invoke(prompt);
  return { draft: result.content as string };
}

async function spyNode(state: typeof GraphState.State) {
  const model = getModel();
  const { context, instructions } = state;
  
  let contextStr = context && context.length > 0 
    ? `Here is data from previously connected agents:\n${context.map((c: any) => `- [${c.type || 'agent'}]: ${typeof c.data === 'object' ? JSON.stringify(c.data) : c.data}`).join('\n')}` 
    : `No prior data from other agents.`;
  let instructionStr = instructions ? `USER INSTRUCTIONS: ${instructions}\n` : '';

  const prompt = `${instructionStr}${contextStr}
You are a Competitive Analyst Spy. Your job is to identify key competitors, their strengths, weaknesses, and strategic positioning.
Write a clear, well-structured competitive analysis in plain text. Use headings and bullet points for readability.
Do NOT output JSON. Write naturally as a professional analyst would.`;
  
  const result = await model.invoke(prompt);
  return { draft: result.content as string };
}

async function genericAgentNode(state: typeof GraphState.State) {
  const model = getModel();
  const { type, context, instructions } = state;
  
  let contextStr = context && context.length > 0 
    ? `Here is data from previously connected agents:\n${context.map((c: any) => `- [${c.type || 'agent'}]: ${typeof c.data === 'object' ? JSON.stringify(c.data) : c.data}`).join('\n')}` 
    : `No prior data from other agents.`;
  let instructionStr = instructions ? `USER INSTRUCTIONS: ${instructions}\n` : '';

  const prompt = `${instructionStr}${contextStr}
You are a ${type} agent. Provide a clear, well-structured evaluation of your specific domain.
Write in plain text with headings and bullet points for readability.
Do NOT output JSON. Write naturally as a professional analyst would.`;
  
  const result = await model.invoke(prompt);
  return { draft: result.content as string };
}

// ----------------------------------------------------
// 2. CONDITIONAL ROUTER
// ----------------------------------------------------

function routeAgent(state: typeof GraphState.State) {
  const t = state.type?.toLowerCase().trim();
  if (t === 'scout') return 'scoutNode';
  if (t === 'spy') return 'spyNode';
  return 'genericAgentNode';
}

// ----------------------------------------------------
// 3. GRAPH ARCHITECTURE
// ----------------------------------------------------

const builder = new StateGraph(GraphState)
  .addNode("scoutNode", scoutNode)
  .addNode("spyNode", spyNode)
  .addNode("genericAgentNode", genericAgentNode)
  
  // The START node acts as a fork. It looks at state.type and routes to the correct node.
  .addConditionalEdges(START, routeAgent, {
    "scoutNode": "scoutNode",
    "spyNode": "spyNode",
    "genericAgentNode": "genericAgentNode"
  })
  
  // All active agent endpoints automatically finish the execution.
  .addEdge("scoutNode", END)
  .addEdge("spyNode", END)
  .addEdge("genericAgentNode", END);

export const graph = builder.compile();
