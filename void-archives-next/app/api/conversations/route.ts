import { NextRequest, NextResponse } from "next/server";
import { createConversation, listConversations } from "@/lib/server/db";

export async function GET() {
  return NextResponse.json(listConversations());
}

export async function POST(req: NextRequest) {
  const { title } = await req.json();
  const id = createConversation(title || "New conversation");
  return NextResponse.json({ id, title: title || "New conversation" });
}
