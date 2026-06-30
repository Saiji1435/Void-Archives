import { NextRequest, NextResponse } from "next/server";
import { addMessage, getMessages } from "@/lib/server/db";
import { chatWithAI } from "@/lib/server/ollama";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return NextResponse.json(getMessages(id));
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { content } = await req.json();

  if (!content || !content.trim()) {
    return NextResponse.json(
      { error: "Message content is required." },
      { status: 400 }
    );
  }

  try {
    // 1. Save the user's message
    addMessage(id, "user", content);

    // 2. Build full history so the AI has context (memory across turns)
    const history = getMessages(id).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // 3. Ask the local AI model for a reply
    const replyText = await chatWithAI(history);

    // 4. Save the AI's reply
    addMessage(id, "assistant", replyText);

    return NextResponse.json({ reply: replyText });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
