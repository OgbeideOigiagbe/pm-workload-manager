"use client";

import { useState } from "react";

import { type Project, type Task } from "@/components/today/types";

type QuickAddTaskFormProps = {
  projects: Project[];
  onCreateTask: (input: {
    title: string;
    due_date?: string;
    project_id?: string;
  }) => Promise<Task>;
};

export function QuickAddTaskForm({
  projects,
  onCreateTask,
}: QuickAddTaskFormProps) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [projectId, setProjectId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Task title is required.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onCreateTask({
        title: trimmedTitle,
        due_date: dueDate || undefined,
        project_id: projectId || undefined,
      });

      setTitle("");
      setDueDate("");
      setProjectId("");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Failed to create task.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
      <div className="mb-3">
        <h2 className="text-lg font-semibold text-zinc-900">Quick Add Task</h2>
        <p className="text-sm text-zinc-600">
          Add a task for today or later without leaving the page.
        </p>
      </div>

      <form className="grid gap-3" onSubmit={handleSubmit}>
        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Title</span>
          <input
            className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Follow up on Q2 roadmap tasks"
            required
          />
        </label>

        <div className="grid gap-3 md:grid-cols-2">
          <label className="grid gap-1 text-sm">
            <span className="font-medium text-zinc-800">Due Date</span>
            <input
              className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
            />
          </label>

          <label className="grid gap-1 text-sm">
            <span className="font-medium text-zinc-800">Project</span>
            <select
              className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
              value={projectId}
              onChange={(event) => setProjectId(event.target.value)}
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

        {error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : null}

        <button
          className="w-full rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-400"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Adding..." : "Add Task"}
        </button>
      </form>
    </section>
  );
}
