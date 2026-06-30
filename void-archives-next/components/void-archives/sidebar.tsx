"use client";

import {
  PlusCircle,
  ListBullets,
  PencilSimple,
  UploadSimple,
  FilePdf,
  YoutubeLogo,
  ArrowSquareOut,
  CheckCircle,
} from "@phosphor-icons/react";
import { InfinityLogo } from "@/components/void-archives/infinity-logo";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { Conversation, Task } from "@/lib/server/db";

interface SidebarProps {
  conversations: Conversation[];
  doneTasks: Task[];
  currentConversationId: number | null;
  onSelectConversation: (id: number) => void;
  onCreateConversation: () => void;
  onUploadFile: () => void;
  onOpenPdf: (taskId: number) => void;
  onShowTaskLists: () => void;
}

const YOUTUBE_URL = "https://youtube.com/@saiji1435";
const PORTFOLIO_URL = "https://ruzben-portfolio-iota.vercel.app";

export function Sidebar({
  conversations,
  doneTasks,
  currentConversationId,
  onSelectConversation,
  onCreateConversation,
  onUploadFile,
  onOpenPdf,
  onShowTaskLists,
}: SidebarProps) {
  return (
    <aside className="w-64 shrink-0 border-r border-border bg-card flex flex-col h-full">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-4 py-5 border-b border-border">
        <InfinityLogo className="w-9 h-[18px] shrink-0" />
        <div className="leading-tight">
          <p className="font-heading text-sm font-semibold tracking-wide">
            VOID
          </p>
          <p className="text-[0.65rem] tracking-[0.2em] text-primary -mt-0.5">
            ARCHIVES
          </p>
        </div>
      </div>

      {/* Top nav group */}
      <nav className="px-3 py-3 flex flex-col gap-1">
        <NavButton icon={PlusCircle} label="Create Tasks" onClick={onCreateConversation} />
        <NavButton icon={ListBullets} label="Task Lists" onClick={onShowTaskLists} />
        <NavButton icon={PencilSimple} label="Edit Tasks" onClick={onShowTaskLists} />
      </nav>

      <Separator />

      {/* Prompt history (scrollable, clickable) */}
      <div className="px-3 py-3 flex-1 min-h-0 flex flex-col">
        <p className="text-[0.7rem] uppercase tracking-wider text-muted-foreground px-2 mb-2">
          Prompt History
        </p>
        <ScrollArea className="flex-1 -mx-1 px-1">
          <div className="flex flex-col gap-1">
            {conversations.length === 0 && (
              <p className="text-xs text-muted-foreground px-2">No archives yet.</p>
            )}
            {conversations.map((c) => (
              <button
                key={c.id}
                onClick={() => onSelectConversation(c.id)}
                className={cn(
                  "text-left text-sm px-2.5 py-2 rounded-lg truncate transition-colors",
                  "hover:bg-accent hover:text-accent-foreground",
                  currentConversationId === c.id
                    ? "bg-accent text-accent-foreground border border-primary/30"
                    : "text-muted-foreground border border-transparent"
                )}
                title={c.title}
              >
                {c.title}
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>

      <Separator />

      {/* Saved tasks: done */}
      <div className="px-3 py-3">
        <p className="text-[0.7rem] uppercase tracking-wider text-muted-foreground px-2 mb-2">
          Saved Tasks: Done
        </p>
        <div className="flex flex-col gap-1 max-h-32 overflow-y-auto">
          {doneTasks.length === 0 && (
            <p className="text-xs text-muted-foreground px-2">None yet.</p>
          )}
          {doneTasks.map((t) => (
            <button
              key={t.id}
              onClick={() => onOpenPdf(t.id)}
              className="flex items-center gap-1.5 text-left text-xs px-2.5 py-1.5 rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground truncate"
              title={t.description}
            >
              <CheckCircle size={13} weight="fill" className="text-primary shrink-0" />
              <span className="truncate">{t.description}</span>
            </button>
          ))}
        </div>
      </div>

      <Separator />

      {/* Upload / PDF */}
      <nav className="px-3 py-3 flex flex-col gap-1">
        <NavButton icon={UploadSimple} label="Upload File" onClick={onUploadFile} />
        <NavButton
          icon={FilePdf}
          label="PDF Converter"
          onClick={() => doneTasks[0] && onOpenPdf(doneTasks[0].id)}
        />
      </nav>

      {/* Footer links */}
      <div className="px-4 py-3 border-t border-border flex flex-col gap-1.5">
        <a
          href={YOUTUBE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
        >
          <YoutubeLogo size={14} weight="fill" /> YouTube
        </a>
        <a
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowSquareOut size={14} /> Portfolio
        </a>
      </div>
    </aside>
  );
}

function NavButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2.5 text-sm px-2.5 py-2 rounded-lg text-foreground hover:bg-accent hover:text-accent-foreground transition-colors text-left"
    >
      <Icon size={16} className="text-primary shrink-0" />
      {label}
    </button>
  );
}
