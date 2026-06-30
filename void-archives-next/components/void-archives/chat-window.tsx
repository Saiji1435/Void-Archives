import { cn } from "@/lib/utils";
import type { Message } from "@/lib/server/db";

export function ChatWindow({ messages }: { messages: Message[] }) {
  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
        Start a new archive or select one from Prompt History to continue.
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-3">
      {messages.map((m) => (
        <div
          key={m.id}
          className={cn(
            "max-w-[70%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap",
            m.role === "user"
              ? "self-end bg-primary text-primary-foreground"
              : "self-start bg-card border border-border"
          )}
        >
          {m.content}
        </div>
      ))}
    </div>
  );
}
