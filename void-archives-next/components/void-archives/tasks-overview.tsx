import { Card } from "@/components/ui/card";
import type { Task } from "@/lib/server/db";

function truncate(str: string, n: number) {
  return str.length > n ? str.slice(0, n - 1) + "…" : str;
}

function TaskColumn({
  title,
  hint,
  tasks,
  emptyText,
}: {
  title: string;
  hint: string;
  tasks: Task[];
  emptyText: string;
}) {
  return (
    <Card className="flex-1 p-0 gap-2">
      <div className="px-4 pt-3 pb-1">
        <h2 className="text-sm font-semibold">
          {title}{" "}
          <span className="text-xs font-normal text-muted-foreground">{hint}</span>
        </h2>
      </div>
      <div className="px-4 pb-3 flex flex-wrap gap-1.5">
        {tasks.length === 0 && (
          <p className="text-xs text-muted-foreground">{emptyText}</p>
        )}
        {tasks.map((t) => (
          <span
            key={t.id}
            title={t.description}
            className="text-xs bg-secondary border border-border text-secondary-foreground px-2.5 py-1 rounded-full"
          >
            {truncate(t.description, 32)}
          </span>
        ))}
      </div>
    </Card>
  );
}

export function TasksOverview({ pendingTasks }: { pendingTasks: Task[] }) {
  const ongoing = pendingTasks.slice(0, 1);
  const upcoming = pendingTasks.slice(1);

  return (
    <div className="flex gap-4 px-6 py-4 border-b border-border">
      <TaskColumn
        title="Ongoing Tasks"
        hint="tasks being processed by the AI"
        tasks={ongoing}
        emptyText="No tasks in progress."
      />
      <TaskColumn
        title="Upcoming Tasks"
        hint="tasks queued in the list"
        tasks={upcoming}
        emptyText="No tasks queued."
      />
    </div>
  );
}
