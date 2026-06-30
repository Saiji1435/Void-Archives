import { NextRequest, NextResponse } from "next/server";
import { createTask, listTasksForConversation } from "@/lib/server/db";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return NextResponse.json(listTasksForConversation(id));
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { description } = await req.json();

  if (!description || !description.trim()) {
    return NextResponse.json(
      { error: "Task description is required." },
      { status: 400 }
    );
  }

  const taskId = createTask(id, description);
  return NextResponse.json({ id: taskId, description, status: "pending" });
}
