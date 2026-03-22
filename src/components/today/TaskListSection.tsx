"use client";

import Link from "next/link";

import { TaskStatusButtons } from "@/components/tasks/TaskStatusButtons";
import { formatTaskStatusLabel } from "@/components/tasks/taskStatus";
import { type Task } from "@/components/today/types";

type TaskListSectionProps = {
  title: string;
  emptyMessage: string;
  tasks: Task[];
  projectNamesById?: Record<string, string>;
  onUpdateTaskStatus?: (taskId: string, status: Task["status"]) => Promise<void>;
  onDeleteTask?: (taskId: string) => Promise<void>;
  pendingTaskId?: string | null;
  deletingTaskId?: string | null;
};

function getTaskMeta(task: Task, projectNamesById?: Record<string, string>): string[] {
  const meta: string[] = [];

  if (task.project_id && projectNamesById?.[task.project_id]) {
    meta.push(projectNamesById[task.project_id]);
  }

  if (task.due_date) {
    meta.push(`Due ${task.due_date}`);
  }

  if (task.priority) {
    meta.push(task.priority.toUpperCase());
  }

  meta.push(formatTaskStatusLabel(task.status));

  return meta;
}

export function TaskListSection({
  title,
  emptyMessage,
  tasks,
  projectNamesById,
  onUpdateTaskStatus,
  onDeleteTask,
  pendingTaskId,
  deletingTaskId,
}: TaskListSectionProps) {
  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-zinc-900">{title}</h2>
        <span className="text-sm text-zinc-500">{tasks.length}</span>
      </div>

      {tasks.length === 0 ? (
        <p className="text-sm text-zinc-600">{emptyMessage}</p>
      ) : (
        <ul className="grid gap-3">
          {tasks.map((task) => {
            const meta = getTaskMeta(task, projectNamesById);
            const isPending = pendingTaskId === task.id;
            const isDeleting = deletingTaskId === task.id;

            return (
              <li
                key={task.id}
                className="rounded-md border border-zinc-200 px-3 py-3"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0">
                    <Link
                      className="font-medium text-zinc-900 underline-offset-4 hover:text-zinc-700 hover:underline"
                      href={`/tasks/${task.id}`}
                    >
                      {task.title}
                    </Link>
                    {meta.length > 0 ? (
                      <p className="mt-1 text-sm text-zinc-600">
                        {meta.join(" | ")}
                      </p>
                    ) : null}
                    {task.notes ? (
                      <p className="mt-2 text-sm text-zinc-600">{task.notes}</p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    {onUpdateTaskStatus ? (
                      <TaskStatusButtons
                        currentStatus={task.status}
                        isPending={isPending || isDeleting}
                        onUpdateStatus={async (status) =>
                          onUpdateTaskStatus(task.id, status)
                        }
                      />
                    ) : null}
                    {onDeleteTask ? (
                      <button
                        className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:border-red-400 hover:text-red-900 disabled:cursor-not-allowed disabled:opacity-50"
                        type="button"
                        onClick={() => void onDeleteTask(task.id)}
                        disabled={isPending || isDeleting}
                      >
                        {isDeleting ? "Deleting..." : "Delete"}
                      </button>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
