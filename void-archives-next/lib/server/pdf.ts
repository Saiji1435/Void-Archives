// lib/server/pdf.ts
// Converts a finished task's result text into a downloadable PDF file.
// Uses PDFKit (open source npm package, no external service required).

import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";

const OUTPUT_DIR = path.join(process.cwd(), "uploads", "pdfs");

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

export function createTaskPDF(
  taskId: number | string,
  description: string,
  resultText: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const fileName = `task-${taskId}-${Date.now()}.pdf`;
    const filePath = path.join(OUTPUT_DIR, fileName);

    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    doc.fontSize(18).text("Void Archives - Task Report", { underline: true });
    doc.moveDown();
    doc.fontSize(12).text(`Task #${taskId}`);
    doc.moveDown(0.5);
    doc.fontSize(14).text("Request:", { underline: true });
    doc.fontSize(12).text(description);
    doc.moveDown();
    doc.fontSize(14).text("Result:", { underline: true });
    doc.fontSize(12).text(resultText);

    doc.end();

    stream.on("finish", () => resolve(filePath));
    stream.on("error", reject);
  });
}
