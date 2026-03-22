"use client";

import Link from "next/link";

import { TaskStatusButtons } from "@/components/tasks/TaskStatusButtons";
import { formatTaskStatusLabel } from "@/components/tasks/taskStatus";
import { type Task } from "@/components/today/types";

type WeekTaskCardProps = {
  task: Task;
  projectName?: string;
  onUpdateTaskStatus: (taskId: string, status: Task["status"]) => Promise<void>;
  pendingTaskId?: string | null;
};

export function WeekTaskCard({
  task,
  projectName,
  onUpdateTaskStatus,
  pendingTaskId,
}: WeekTaskCardProps) {
  const isPending = pendingTaskId === task.id;

  return (
    <article className="rounded-lg border border-zinc-200 bg-white p-3 shadow-sm">
      <div className="space-y-2">
        <Link
          className="block text-sm font-semibold text-zinc-900 underline-offset-4 hover:text-zinc-700 hover:underline"
          href={`/tasks/${task.id}`}
        >
          {task.title}
        </Link>

        <div className="flex flex-wrap gap-2 text-xs text-zinc-600">
          <span className="rounded bg-zinc-100 px-2 py-1">
            {formatTaskStatusLabel(task.status)}
          </span>
          {task.priority ? (
            <span className="rounded bg-zinc-100 px-2 py-1">
              {task.priority.toUpperCase()}
            </span>
          ) : null}
        </div>

        {projectName ? (
          <p className="text-xs text-zinc-600">{projectName}</p>
        ) : null}

        <TaskStatusButtons
          currentStatus={task.status}
          isPending={isPending}
          onUpdateStatus={async (status) => onUpdateTaskStatus(task.id, status)}
        />
      </div>
    </article>
  );
}
