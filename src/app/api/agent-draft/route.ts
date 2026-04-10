import { NextResponse } from 'next/server';
import { graph } from '@/lib/agents/draft-graph';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const { type, inputs, instructions } = await req.json();
    const result = await graph.invoke({
      type,
      context: inputs,
      instructions
    });

    const draft = result.draft;

    return NextResponse.json({ draft });
  } catch (error: any) {
    console.error("Draft Generation Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
