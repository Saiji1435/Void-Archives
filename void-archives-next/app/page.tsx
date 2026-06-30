"use client";

import { useEffect, useState, useCallback } from "react";
import { Sidebar } from "@/components/void-archives/sidebar";
import { TopBar } from "@/components/void-archives/top-bar";
import { TasksOverview } from "@/components/void-archives/tasks-overview";
import { ChatWindow } from "@/components/void-archives/chat-window";
import { TaskPanel, TaskPanelState } from "@/components/void-archives/task-panel";
import { Composer } from "@/components/void-archives/composer";
import type { Conversation, Message, Task } from "@/lib/server/db";

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [draft, setDraft] = useState("");
  const [taskPanelState, setTaskPanelState] = useState<TaskPanelState>({ status: "idle" });
  const [pendingFileDescription, setPendingFileDescription] = useState<string | null>(null);

  const doneTasks = tasks.filter((t) => t.status === "done");
  const pendingTasks = tasks.filter((t) => t.status === "pending");

  const loadConversations = useCallback(async () => {
    const res = await fetch("/api/conversations");
    setConversations(await res.json());
  }, []);

  const loadMessages = useCallback(async (id: number) => {
    const res = await fetch(`/api/conversations/${id}/messages`);
    setMessages(await res.json());
  }, []);

  const loadTasks = useCallback(async (id: number) => {
    const res = await fetch(`/api/conversations/${id}/tasks`);
    setTasks(await res.json());
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/conversations")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setConversations(data);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCreateConversation() {
    const title = window.prompt("Name this archive:", "Untitled Archive") || "Untitled Archive";
    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    const conv = await res.json();
    await loadConversations();
    await handleSelectConversation(conv.id);
  }

  async function handleSelectConversation(id: number) {
    setCurrentConversationId(id);
    setTaskPanelState({ status: "idle" });
    await Promise.all([loadMessages(id), loadTasks(id)]);
  }

  async function handleSendMessage() {
    const text = draft.trim();
    if (!text) return;

    let conversationId = currentConversationId;
    if (!conversationId) {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: text.slice(0, 40) || "Untitled Archive" }),
      });
      const conv = await res.json();
      conversationId = conv.id;
      setCurrentConversationId(conversationId);
      await loadConversations();
    }

    setMessages((prev) => [
      ...prev,
      { id: Date.now(), conversation_id: conversationId!, role: "user", content: text, created_at: "" },
    ]);
    setDraft("");

    const res = await fetch(`/api/conversations/${conversationId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text }),
    });
    const data = await res.json();

    if (data.error) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, conversation_id: conversationId!, role: "assistant", content: `Error: ${data.error}`, created_at: "" },
      ]);
      return;
    }

    setMessages((prev) => [
      ...prev,
      { id: Date.now() + 1, conversation_id: conversationId!, role: "assistant", content: data.reply, created_at: "" },
    ]);
  }

  function handleAttachClick() {
    if (!currentConversationId) {
      window.alert("Start or open an archive first (Create Tasks), then attach a file.");
      return;
    }
    const description = window.prompt("What should be done with this file?") || "";
    setPendingFileDescription(description);
  }

  async function handleFileSelected(file: File) {
    if (!currentConversationId) return;
    const description = pendingFileDescription ?? "";

    const formData = new FormData();
    formData.append("file", file);
    formData.append("description", description);

    const res = await fetch(`/api/conversations/${currentConversationId}/files`, {
      method: "POST",
      body: formData,
    });
    const data = await res.json();

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        conversation_id: currentConversationId,
        role: "user",
        content: `[Uploaded file: ${data.fileName}] ${description}`,
        created_at: "",
      },
    ]);

    setTaskPanelState({ status: "pending", text: "Task created. Attempting to complete..." });
    await loadTasks(currentConversationId);
    await attemptTask(data.taskId);
  }

  async function attemptTask(taskId: number, additionalInfo?: string) {
    const res = await fetch(`/api/tasks/${taskId}/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ additionalInfo }),
    });
    const data = await res.json();

    if (data.error) {
      setTaskPanelState({ status: "error", message: data.error });
      return;
    }
    if (data.status === "needs_more_info") {
      setTaskPanelState({ status: "needs_more_info", question: data.question, taskId });
    } else if (data.status === "done") {
      setTaskPanelState({ status: "done", result: data.result, taskId });
    }

    if (currentConversationId) await loadTasks(currentConversationId);
  }

  function handleOpenPdf(taskId: number) {
    window.open(`/api/tasks/${taskId}/pdf`, "_blank");
  }

  function handleShowTaskLists() {
    // Tasks overview is always visible at the top; this just nudges focus there.
    document.getElementById("tasks-overview")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <Sidebar
        conversations={conversations}
        doneTasks={doneTasks}
        currentConversationId={currentConversationId}
        onSelectConversation={handleSelectConversation}
        onCreateConversation={handleCreateConversation}
        onUploadFile={handleAttachClick}
        onOpenPdf={handleOpenPdf}
        onShowTaskLists={handleShowTaskLists}
      />

      <main className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <div id="tasks-overview">
          <TasksOverview pendingTasks={pendingTasks} />
        </div>
        <ChatWindow messages={messages} />
        <TaskPanel
          state={taskPanelState}
          onSubmitAdditionalInfo={(info) => {
            if (taskPanelState.status === "needs_more_info") {
              attemptTask(taskPanelState.taskId, info);
            }
          }}
        />
        <Composer
          value={draft}
          onChange={setDraft}
          onSubmit={handleSendMessage}
          onAttachClick={handleAttachClick}
          onFileSelected={handleFileSelected}
        />
      </main>
    </div>
  );
}
