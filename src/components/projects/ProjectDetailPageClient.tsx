"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ViewNav } from "@/components/navigation/ViewNav";
import {
  createTask,
  fetchProjectById,
  updateProject,
  updateTaskStatus,
} from "@/components/today/api";
import { TaskListSection } from "@/components/today/TaskListSection";
import { type ProjectDetail } from "@/components/today/types";

type ProjectDetailPageClientProps = {
  id: string;
};

async function loadProjectDetail(id: string): Promise<ProjectDetail> {
  return fetchProjectById(id);
}

export function ProjectDetailPageClient({ id }: ProjectDetailPageClientProps) {
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [pendingTaskId, setPendingTaskId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");

  useEffect(() => {
    let isCancelled = false;

    setIsLoading(true);
    setError(null);

    void (async () => {
      try {
        const nextProject = await loadProjectDetail(id);

        if (!isCancelled) {
          setProject(nextProject);
        }
      } catch (loadError) {
        if (!isCancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Failed to load project.",
          );
        }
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

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!project) {
      return;
    }

    setIsSaving(true);
    setError(null);
    setSuccessMessage(null);

    try {
      await updateProject(project.id, {
        name: project.name,
        description: project.description,
        status: project.status,
        start_date: project.start_date,
        target_end_date: project.target_end_date,
        project_notes: project.project_notes,
      });

      const refreshedProject = await loadProjectDetail(project.id);
      setProject(refreshedProject);
      setSuccessMessage("Project saved.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Failed to save project.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function updateField<K extends keyof ProjectDetail>(key: K, value: ProjectDetail[K]) {
    setProject((current) => (current ? { ...current, [key]: value } : current));
    setSuccessMessage(null);
  }

  async function handleUpdateTaskStatus(taskId: string, status: ProjectDetail["tasks_by_status"]["done"][number]["status"]) {
    if (!project) {
      return;
    }

    setPendingTaskId(taskId);
    setError(null);
    setSuccessMessage(null);

    try {
      await updateTaskStatus(taskId, status);
      const refreshedProject = await loadProjectDetail(project.id);
      setProject(refreshedProject);
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Failed to update task.",
      );
    } finally {
      setPendingTaskId(null);
    }
  }

  async function handleCreateTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!project) {
      return;
    }

    const trimmedTitle = newTaskTitle.trim();

    if (!trimmedTitle) {
      setError("Task title is required.");
      return;
    }

    setIsCreatingTask(true);
    setError(null);
    setSuccessMessage(null);

    try {
      await createTask({
        title: trimmedTitle,
        due_date: newTaskDueDate || undefined,
        project_id: project.id,
      });

      const refreshedProject = await loadProjectDetail(project.id);
      setProject(refreshedProject);
      setNewTaskTitle("");
      setNewTaskDueDate("");
      setSuccessMessage("Task added to project.");
    } catch (createError) {
      setError(
        createError instanceof Error
          ? createError.message
          : "Failed to create task.",
      );
    } finally {
      setIsCreatingTask(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900">
      <div className="mx-auto grid w-full max-w-6xl gap-6">
        <header className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4">
            <div>
              <Link
                className="text-sm font-medium text-zinc-600 underline-offset-4 hover:text-zinc-900 hover:underline"
                href="/today"
              >
                Back to today
              </Link>
              <h1 className="mt-2 text-3xl font-semibold">
                {project?.name ?? "Project Detail"}
              </h1>
              <p className="mt-2 text-sm text-zinc-600">
                Keep the project setup lightweight, then use notes for the real PM context.
              </p>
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
            <p className="text-sm text-zinc-600">Loading project...</p>
          </section>
        ) : error ? (
          <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
            <p className="text-sm text-zinc-600">Project data could not be loaded.</p>
          </section>
        ) : !project ? (
          <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
            <p className="text-sm text-zinc-600">Project not found.</p>
          </section>
        ) : (
          <>
            <form className="grid gap-6 xl:grid-cols-[1fr_0.9fr]" onSubmit={handleSave}>
              <section className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
                <div className="mb-4">
                  <h2 className="text-lg font-semibold text-zinc-900">Core Project Details</h2>
                  <p className="text-sm text-zinc-600">
                    Keep the structured fields focused on the essentials.
                  </p>
                </div>

                <div className="grid gap-4">
                  <label className="grid gap-1 text-sm">
                    <span className="font-medium text-zinc-800">Name</span>
                    <input
                      className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
                      value={project.name}
                      onChange={(event) => updateField("name", event.target.value)}
                      required
                    />
                  </label>

                  <label className="grid gap-1 text-sm">
                    <span className="font-medium text-zinc-800">Description</span>
                    <textarea
                      className="min-h-24 rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
                      value={project.description ?? ""}
                      onChange={(event) =>
                        updateField("description", event.target.value.trim() || null)
                      }
                    />
                  </label>

                  <div className="grid gap-4 md:grid-cols-3">
                    <label className="grid gap-1 text-sm">
                      <span className="font-medium text-zinc-800">Status</span>
                      <select
                        className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
                        value={project.status}
                        onChange={(event) =>
                          updateField("status", event.target.value as ProjectDetail["status"])
                        }
                      >
                        <option value="active">active</option>
                        <option value="on_hold">on hold</option>
                        <option value="done">done</option>
                      </select>
                    </label>

                    <label className="grid gap-1 text-sm">
                      <span className="font-medium text-zinc-800">Start Date</span>
                      <input
                        className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
                        type="date"
                        value={project.start_date ?? ""}
                        onChange={(event) =>
                          updateField("start_date", event.target.value || null)
                        }
                      />
                    </label>

                    <label className="grid gap-1 text-sm">
                      <span className="font-medium text-zinc-800">Target End Date</span>
                      <input
                        className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
                        type="date"
                        value={project.target_end_date ?? ""}
                        onChange={(event) =>
                          updateField("target_end_date", event.target.value || null)
                        }
                      />
                    </label>
                  </div>
                </div>
              </section>

              <div className="grid gap-6">
                <section className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
                  <div className="mb-3">
                    <h2 className="text-lg font-semibold text-zinc-900">Project Progress</h2>
                    <p className="text-sm text-zinc-600">
                      A simple view of task completion for this project.
                    </p>
                  </div>

                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="rounded-md border border-zinc-200 px-3 py-3">
                      <p className="text-sm text-zinc-500">Percent Done</p>
                      <p className="mt-1 text-2xl font-semibold text-zinc-900">
                        {project.percent_done}%
                      </p>
                    </div>
                    <div className="rounded-md border border-zinc-200 px-3 py-3">
                      <p className="text-sm text-zinc-500">Done Tasks</p>
                      <p className="mt-1 text-2xl font-semibold text-zinc-900">
                        {project.done_tasks}
                      </p>
                    </div>
                    <div className="rounded-md border border-zinc-200 px-3 py-3">
                      <p className="text-sm text-zinc-500">Total Tasks</p>
                      <p className="mt-1 text-2xl font-semibold text-zinc-900">
                        {project.total_tasks}
                      </p>
                    </div>
                  </div>
                </section>

                <section className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
                  <div className="mb-3">
                    <h2 className="text-lg font-semibold text-zinc-900">Key Project Context</h2>
                    <p className="text-sm text-zinc-600">
                      Use one open notes field for the real project context, decisions, and PM working notes.
                    </p>
                  </div>

                  <label className="grid gap-1 text-sm">
                    <span className="font-medium text-zinc-800">Project Notes</span>
                    <textarea
                      className="min-h-64 rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
                      value={project.project_notes ?? ""}
                      onChange={(event) =>
                        updateField("project_notes", event.target.value || null)
                      }
                      placeholder="Add key context, open questions, stakeholder notes, risks, or next decisions."
                    />
                  </label>
                </section>

                <button
                  className="w-fit rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-400"
                  type="submit"
                  disabled={isSaving}
                >
                  {isSaving ? "Saving..." : "Save Project"}
                </button>
              </div>
            </form>

            <section className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
              <div className="mb-3">
                <h2 className="text-lg font-semibold text-zinc-900">Add Project Task</h2>
                <p className="text-sm text-zinc-600">
                  Create a new task directly inside this project.
                </p>
              </div>

              <form className="grid gap-4" onSubmit={handleCreateTask}>
                <label className="grid gap-1 text-sm">
                  <span className="font-medium text-zinc-800">Title</span>
                  <input
                    className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
                    value={newTaskTitle}
                    onChange={(event) => setNewTaskTitle(event.target.value)}
                    placeholder="Add stakeholder follow-up task"
                    required
                  />
                </label>

                <label className="grid gap-1 text-sm">
                  <span className="font-medium text-zinc-800">Due Date</span>
                  <input
                    className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
                    type="date"
                    value={newTaskDueDate}
                    onChange={(event) => setNewTaskDueDate(event.target.value)}
                  />
                </label>

                <button
                  className="w-fit rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-400"
                  type="submit"
                  disabled={isCreatingTask}
                >
                  {isCreatingTask ? "Adding..." : "Add Task"}
                </button>
              </form>
            </section>

            <div className="grid gap-6 xl:grid-cols-2">
              <TaskListSection
                title="Not Started"
                tasks={project.tasks_by_status.not_started}
                emptyMessage="No not-started tasks."
                onUpdateTaskStatus={handleUpdateTaskStatus}
                pendingTaskId={pendingTaskId}
              />
              <TaskListSection
                title="In Progress"
                tasks={project.tasks_by_status.in_progress}
                emptyMessage="No in-progress tasks."
                onUpdateTaskStatus={handleUpdateTaskStatus}
                pendingTaskId={pendingTaskId}
              />
              <TaskListSection
                title="Completed"
                tasks={project.tasks_by_status.done}
                emptyMessage="No completed tasks."
                onUpdateTaskStatus={handleUpdateTaskStatus}
                pendingTaskId={pendingTaskId}
              />
            </div>
          </>
        )}
      </div>
    </main>
  );
}
