// lib/server/ollama.ts
// Bridge between our app and the local AI model running through Ollama
// (open source, runs on your machine at localhost:11434). No API key
// needed because it's not a cloud service — it runs on YOUR computer.

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "llama3.1";

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export async function chatWithAI(messages: ChatMessage[]): Promise<string> {
  const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      messages,
      stream: false,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(
      `Ollama request failed (${response.status}): ${errText}. ` +
        `Make sure Ollama is running and you've pulled the model with "ollama pull ${OLLAMA_MODEL}".`
    );
  }

  const data = await response.json();
  return data.message.content as string;
}
