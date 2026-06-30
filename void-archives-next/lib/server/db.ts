// lib/server/db.ts
// Creates and manages our local database (a single file: db/archives.db).
// better-sqlite3 stores everything in one file on disk — no separate
// database server needed.

import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(process.cwd(), "db", "archives.db");
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS conversations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id INTEGER NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id)
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id INTEGER NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    result TEXT,
    pdf_path TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id)
  );
`);

export interface Conversation {
  id: number;
  title: string;
  created_at: string;
}

export interface Message {
  id: number;
  conversation_id: number;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
}

export interface Task {
  id: number;
  conversation_id: number;
  description: string;
  status: "pending" | "done";
  result: string | null;
  pdf_path: string | null;
  created_at: string;
}

export function createConversation(title: string): number {
  const stmt = db.prepare("INSERT INTO conversations (title) VALUES (?)");
  return Number(stmt.run(title).lastInsertRowid);
}

export function getConversation(id: number | string): Conversation | undefined {
  return db.prepare("SELECT * FROM conversations WHERE id = ?").get(id) as
    | Conversation
    | undefined;
}

export function listConversations(): Conversation[] {
  return db
    .prepare("SELECT * FROM conversations ORDER BY created_at DESC")
    .all() as Conversation[];
}

export function addMessage(
  conversationId: number | string,
  role: string,
  content: string
): number {
  const stmt = db.prepare(
    "INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?)"
  );
  return Number(stmt.run(conversationId, role, content).lastInsertRowid);
}

export function getMessages(conversationId: number | string): Message[] {
  return db
    .prepare(
      "SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC"
    )
    .all(conversationId) as Message[];
}

export function createTask(
  conversationId: number | string,
  description: string
): number {
  const stmt = db.prepare(
    "INSERT INTO tasks (conversation_id, description) VALUES (?, ?)"
  );
  return Number(stmt.run(conversationId, description).lastInsertRowid);
}

export function completeTask(
  taskId: number | string,
  result: string,
  pdfPath: string
) {
  const stmt = db.prepare(
    "UPDATE tasks SET status = 'done', result = ?, pdf_path = ? WHERE id = ?"
  );
  return stmt.run(result, pdfPath, taskId);
}

export function getTask(taskId: number | string): Task | undefined {
  return db.prepare("SELECT * FROM tasks WHERE id = ?").get(taskId) as
    | Task
    | undefined;
}

export function listTasksForConversation(
  conversationId: number | string
): Task[] {
  return db
    .prepare(
      "SELECT * FROM tasks WHERE conversation_id = ? ORDER BY created_at DESC"
    )
    .all(conversationId) as Task[];
}
