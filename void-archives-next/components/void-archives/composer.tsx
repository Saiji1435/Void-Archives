"use client";

import { useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Paperclip, PaperPlaneRight } from "@phosphor-icons/react";

export function Composer({
  value,
  onChange,
  onSubmit,
  onAttachClick,
  onFileSelected,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onAttachClick: () => void;
  onFileSelected: (file: File) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="px-6 pb-5 pt-1">
      <p className="text-xs text-muted-foreground mb-2">Chat box of the user:</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (value.trim()) onSubmit();
        }}
        className="flex items-center gap-2"
      >
        <input
          ref={fileInputRef}
          type="file"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFileSelected(file);
            e.target.value = "";
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => {
            onAttachClick();
            fileInputRef.current?.click();
          }}
          title="Attach a file"
        >
          <Paperclip size={16} />
        </Button>
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Type a prompt or describe a task..."
          autoComplete="off"
        />
        <Button type="submit" size="icon">
          <PaperPlaneRight size={16} />
        </Button>
      </form>
    </div>
  );
}
