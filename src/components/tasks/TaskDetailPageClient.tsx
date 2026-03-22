"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ViewNav } from "@/components/navigation/ViewNav";
import {
  deleteTask,
  fetchProjects,
  fetchTaskById,
  updateTask,
} from "@/components/today/api";
import { TaskStatusButtons } from "@/components/tasks/TaskStatusButtons";
import { formatTaskStatusLabel } from "@/components/tasks/taskStatus";
import { type Project, type TaskDetail, type TaskPriority } from "@/components/today/types";

type TaskDetailPageClientProps = {
  id: string;
};

const TASK_PRIORITY_OPTIONS: Array<{ label: string; value: TaskPriority }> = [
  { label: "P0", value: "p0" },
  { label: "P1", value: "p1" },
  { label: "P2", value: "p2" },
  { label: "P3", value: "p3" },
];

async function fetchTaskDetailPageData(id: string): Promise<{
  task: TaskDetail;
  projects: Project[];
}> {
  const [taskData, projectData] = await Promise.all([
    fetchTaskById(id),
    fetchProjects(),
  ]);

  return {
    task: taskData,
    projects: projectData,
  };
}

export function TaskDetailPageClient({ id }: TaskDetailPageClientProps) {
  const router = useRouter();
  const [task, setTask] = useState<TaskDetail | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingStage, setIsUpdatingStage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    setIsLoading(true);
    setError(null);

    void (async () => {
      try {
        const { task: taskData, projects: projectData } =
          await fetchTaskDetailPageData(id);

        if (isCancelled) {
          return;
        }

        setTask(taskData);
        setProjects(projectData);
      } catch (loadError) {
        if (isCancelled) {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Failed to load task.",
        );
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      isCancelled = true;
    };
  }, [id]);

  function updateField<K extends keyof TaskDetail>(key: K, value: TaskDetail[K]) {
    setTask((current) => (current ? { ...current, [key]: value } : current));
    setSuccessMessage(null);
  }

  async function handleUpdateStage(status: TaskDetail["status"]) {
    if (!task || task.status === status) {
      return;
    }

    setIsUpdatingStage(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const updatedTask = await updateTask(task.id, { status });

      setTask((current) =>
        current
          ? {
              ...current,
              ...updatedTask,
              project: current.project,
            }
          : current,
      );
      setSuccessMessage("Task stage updated.");
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Failed to update task stage.",
      );
    } finally {
      setIsUpdatingStage(false);
    }
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!task) {
      return;
    }

    setIsSaving(true);
    setError(null);
    setSuccessMessage(null);

    try {
      await updateTask(task.id, {
        title: task.title,
        due_date: task.due_date,
        status: task.status,
        priority: task.priority,
        project_id: task.project_id,
        notes: task.notes,
      });

      const refreshedTask = await fetchTaskById(task.id);
      setTask(refreshedTask);
      setSuccessMessage("Task saved.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Failed to save task.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    setError(null);

    try {
      await deleteTask(id);
      router.push("/tasks");
      router.refresh();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Failed to delete task.",
      );
      setIsDeleting(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900">
      <div className="mx-auto grid w-full max-w-5xl gap-6">
        <header className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <Link
                  className="text-sm font-medium text-zinc-600 underline-offset-4 hover:text-zinc-900 hover:underline"
                  href="/tasks"
                >
                  Back to tasks
                </Link>
                <h1 className="mt-2 text-3xl font-semibold">
                  {task?.title ?? "Task Detail"}
                </h1>
                <p className="mt-2 text-sm text-zinc-600">
                  Review the task context, adjust its state, and keep its project link current.
                </p>
              </div>

              <button
                className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:border-red-400 hover:text-red-900 disabled:cursor-not-allowed disabled:opacity-50"
                type="button"
                onClick={() => void handleDelete()}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete Task"}
              </button>
            </div>

            <ViewNav />
          </div>
        </header>

        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {successMessage ? (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {successMessage}
          </div>
        ) : null}

        {isLoading ? (
          <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
            <p className="text-sm text-zinc-600">Loading task detail...</p>
          </section>
        ) : error ? (
          <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
            <p className="text-sm text-zinc-600">Task data could not be loaded.</p>
          </section>
        ) : !task ? (
          <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
            <p className="text-sm text-zinc-600">Task not found.</p>
          </section>
        ) : (
          <>
            <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <p className="text-sm font-medium text-zinc-500">Current Project</p>
                  <p className="mt-1 text-sm text-zinc-900">
                    {task.project ? task.project.name : "No project"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-500">Created</p>
                  <p className="mt-1 text-sm text-zinc-900">{task.created_at.slice(0, 10)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-500">Last Updated</p>
                  <p className="mt-1 text-sm text-zinc-900">{task.updated_at.slice(0, 10)}</p>
                </div>
              </div>
            </section>

            <section className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-zinc-900">Task Stage</h2>
                <p className="text-sm text-zinc-600">
                  Current stage: {formatTaskStatusLabel(task.status)}.
                </p>
              </div>

              <TaskStatusButtons
                currentStatus={task.status}
                isPending={isUpdatingStage || isSaving || isDeleting}
                onUpdateStatus={handleUpdateStage}
              />
            </section>

            <form className="grid gap-6" onSubmit={handleSave}>
              <section className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
                <div className="mb-4">
                  <h2 className="text-lg font-semibold text-zinc-900">Task Details</h2>
                  <p className="text-sm text-zinc-600">
                    Keep the task title, due date, priority, project link, and notes up to date here.
                  </p>
                </div>

                <div className="grid gap-4">
                  <label className="grid gap-1 text-sm">
                    <span className="font-medium text-zinc-800">Title</span>
                    <input
                      className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
                      value={task.title}
                      onChange={(event) => updateField("title", event.target.value)}
                      required
                    />
                  </label>

                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <label className="grid gap-1 text-sm">
                      <span className="font-medium text-zinc-800">Priority</span>
                      <select
                        className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
                        value={task.priority ?? ""}
                        onChange={(event) =>
                          updateField(
                            "priority",
                            (event.target.value || null) as TaskDetail["priority"],
                          )
                        }
                      >
                        <option value="">No priority</option>
                        {TASK_PRIORITY_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="grid gap-1 text-sm">
                      <span className="font-medium text-zinc-800">Due Date</span>
                      <input
                        className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
                        type="date"
                        value={task.due_date ?? ""}
                        onChange={(event) =>
                          updateField("due_date", event.target.value || null)
                        }
                      />
                    </label>

                    <label className="grid gap-1 text-sm">
                      <span className="font-medium text-zinc-800">Project</span>
                      <select
                        className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
                        value={task.project_id ?? ""}
                        onChange={(event) =>
                          updateField("project_id", event.target.value || null)
                        }
                      >
                        <option value="">No project</option>
                        {projects.map((project) => (
                          <option key={project.id} value={project.id}>
                            {project.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="grid gap-1 text-sm">
                    <span className="font-medium text-zinc-800">Notes</span>
                    <textarea
                      className="min-h-40 rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
                      value={task.notes ?? ""}
                      onChange={(event) =>
                        updateField("notes", event.target.value.trim() || null)
                      }
                      placeholder="Add context, blockers, or follow-up details."
                    />
                  </label>
                </div>
              </section>

              <div className="flex justify-end">
                <button
                  className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-400"
                  type="submit"
                  disabled={isSaving}
                >
                  {isSaving ? "Saving..." : "Save Task"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </main>
  );
}
