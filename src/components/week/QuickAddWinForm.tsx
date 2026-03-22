"use client";

import { useState } from "react";

import { type Project, type Win } from "@/components/today/types";

type QuickAddWinFormProps = {
  projects: Project[];
  todayISO: string;
  onCreateWin: (input: {
    title: string;
    date?: string;
    project_id?: string;
  }) => Promise<Win>;
};

export function QuickAddWinForm({
  projects,
  todayISO,
  onCreateWin,
}: QuickAddWinFormProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(todayISO);
  const [projectId, setProjectId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Win title is required.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onCreateWin({
        title: trimmedTitle,
        date: date || undefined,
        project_id: projectId || undefined,
      });

      setTitle("");
      setDate(todayISO);
      setProjectId("");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Failed to create win.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
      <div className="mb-3">
        <h2 className="text-lg font-semibold text-zinc-900">Quick Add Win</h2>
        <p className="text-sm text-zinc-600">
          Log a completed result for the week without leaving the page.
        </p>
      </div>

      <form className="grid gap-3" onSubmit={handleSubmit}>
        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Title</span>
          <input
            className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Closed the rollout checklist"
            required
          />
        </label>

        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Date</span>
          <input
            className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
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

        {error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : null}

        <button
          className="w-full rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-400"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Saving..." : "Add Win"}
        </button>
      </form>
    </section>
  );
}
