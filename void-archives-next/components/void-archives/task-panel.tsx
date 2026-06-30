"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DownloadSimple } from "@phosphor-icons/react";

export type TaskPanelState =
  | { status: "idle" }
  | { status: "pending"; text: string }
  | { status: "needs_more_info"; question: string; taskId: number }
  | { status: "done"; result: string; taskId: number }
  | { status: "error"; message: string };

export function TaskPanel({
  state,
  onSubmitAdditionalInfo,
}: {
  state: TaskPanelState;
  onSubmitAdditionalInfo: (info: string) => void;
}) {
  const [info, setInfo] = useState("");

  if (state.status === "idle") return null;

  return (
    <Card className="mx-6 mb-3 p-0 gap-2">
      <div className="px-4 pt-3 pb-3">
        <h3 className="text-sm font-semibold text-primary mb-1">Task Status</h3>

        {state.status === "pending" && (
          <p className="text-sm text-muted-foreground">{state.text}</p>
        )}

        {state.status === "error" && (
          <p className="text-sm text-destructive">{state.message}</p>
        )}

        {state.status === "needs_more_info" && (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">
              AI needs more info: {state.question}
            </p>
            <div className="flex gap-2">
              <Input
                value={info}
                onChange={(e) => setInfo(e.target.value)}
                placeholder="Provide additional info..."
                onKeyDown={(e) => {
                  if (e.key === "Enter" && info.trim()) {
                    onSubmitAdditionalInfo(info.trim());
                    setInfo("");
                  }
                }}
              />
              <Button
                size="sm"
                onClick={() => {
                  if (info.trim()) {
                    onSubmitAdditionalInfo(info.trim());
                    setInfo("");
                  }
                }}
              >
                Send
              </Button>
            </div>
          </div>
        )}

        {state.status === "done" && (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">Task complete: {state.result}</p>
            <a
              href={`/api/tasks/${state.taskId}/pdf`}
              download
              className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline w-fit"
            >
              <DownloadSimple size={14} /> Download PDF report
            </a>
          </div>
        )}
      </div>
    </Card>
  );
}
