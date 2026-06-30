import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import { getTask } from "@/lib/server/db";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ taskId: string }> }
) {
  const { taskId } = await params;
  const task = getTask(taskId);

  if (!task || !task.pdf_path || !fs.existsSync(task.pdf_path)) {
    return NextResponse.json(
      { error: "PDF not available for this task yet." },
      { status: 404 }
    );
  }

  const fileBuffer = fs.readFileSync(task.pdf_path);
  return new NextResponse(fileBuffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="task-${taskId}.pdf"`,
    },
  });
}
