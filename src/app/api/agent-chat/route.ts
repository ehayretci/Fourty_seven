import { NextResponse } from 'next/server';
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { SystemMessage, HumanMessage, AIMessage } from '@langchain/core/messages';

export const dynamic = 'force-dynamic';

const getModel = () => new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  maxOutputTokens: 2048,
  temperature: 0.7,
  apiKey: process.env.GOOGLE_API_KEY,
  maxRetries: 3,
});

export async function POST(req: Request) {
  try {
    const { type, draft, messages } = await req.json();
    const model = getModel();

    const systemPrompt = `You are a product ideation agent of type '${type}'. 
The user is working with you to refine your current draft. Here is the current draft:

---
${draft}
---

Reply to their messages directly via conversational text.
If they requested a change to the draft, YOU MUST include the FULL updated draft wrapped in a special block at the very end of your response like so:

---DRAFT_START---
(the complete updated draft here, in plain readable text)
---DRAFT_END---

Important rules:
- The draft should be plain, human-readable text with headings and bullet points. NOT JSON.
- Always include the FULL draft in the block, not just the changed parts.
- If the user is just asking a question (not requesting changes), do NOT include the draft block.
`;

    const formattedMessages = [
        new SystemMessage(systemPrompt),
        ...messages.map((m: any) => m.role === 'user' ? new HumanMessage(m.content) : new AIMessage(m.content))
    ];

    const result = await model.invoke(formattedMessages);
    const content = result.content as string;

    let newDraft = null;
    const draftBlockRegex = /---DRAFT_START---([\s\S]*?)---DRAFT_END---/;
    const match = content.match(draftBlockRegex);
    
    if (match) {
        newDraft = match[1].trim();
    }

    // Strip the draft block out of the conversational response so it looks clean in chat
    const cleanResponse = content.replace(draftBlockRegex, '').trim();

    return NextResponse.json({ 
        response: cleanResponse,
        newDraft
    });
  } catch (error: any) {
    console.error("Chat Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
