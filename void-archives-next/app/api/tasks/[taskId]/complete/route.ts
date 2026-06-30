import { NextRequest, NextResponse } from "next/server";
import { completeTask, getTask } from "@/lib/server/db";
import { chatWithAI } from "@/lib/server/ollama";
import { createTaskPDF } from "@/lib/server/pdf";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ taskId: string }> }
) {
  const { taskId } = await params;
  const { additionalInfo } = await req.json();

  const task = getTask(taskId);
  if (!task) {
    return NextResponse.json({ error: "Task not found." }, { status: 404 });
  }

  try {
    const prompt = additionalInfo
      ? `${task.description}\n\nAdditional info provided: ${additionalInfo}`
      : task.description;

    const aiReply = await chatWithAI([
      {
        role: "system",
        content:
          'You are completing a task. If you have everything you need, ' +
          'start your reply with "DONE:" followed by the result. ' +
          'If you need more information from the user, start your reply ' +
          'with "NEED_INFO:" followed by what you need.',
      },
      { role: "user", content: prompt },
    ]);

    if (aiReply.startsWith("NEED_INFO:")) {
      return NextResponse.json({
        status: "needs_more_info",
        question: aiReply.replace("NEED_INFO:", "").trim(),
      });
    }

    const resultText = aiReply.replace("DONE:", "").trim();
    const pdfPath = await createTaskPDF(taskId, task.description, resultText);

    completeTask(taskId, resultText, pdfPath);

    return NextResponse.json({
      status: "done",
      result: resultText,
      pdfPath,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
