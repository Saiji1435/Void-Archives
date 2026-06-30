import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { createTask } from "@/lib/server/db";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const description = (formData.get("description") as string) || "";

  if (!file) {
    return NextResponse.json({ error: "No file was uploaded." }, { status: 400 });
  }

  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }

  const safeName = `${Date.now()}-${file.name}`;
  const filePath = path.join(UPLOAD_DIR, safeName);
  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(filePath, buffer);

  const taskDescription = description
    ? `File uploaded: ${file.name}. Instructions: ${description}`
    : `File uploaded: ${file.name}. No further instructions given.`;

  const taskId = createTask(id, taskDescription);

  return NextResponse.json({
    taskId,
    fileName: file.name,
    storedPath: filePath,
    description: taskDescription,
  });
}
