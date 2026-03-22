"use client";

import { useState } from "react";

import { type Project, type Task, type Win } from "@/components/today/types";

type WinFormProps = {
  projects: Project[];
  tasks: Task[];
  submitLabel: string;
  initialValue?: Partial<Win>;
  onSubmit: (input: {
    title: string;
    date?: string;
    description?: string;
    project_id?: string;
    task_id?: string;
    category: string;
    impact?: string;
    outcome?: string;
    evidence_links?: string[];
    tags?: string[];
    review_summary?: string;
  }) => Promise<unknown>;
  onCancel?: () => void;
};

function stringListToTextarea(value: string[] | undefined): string {
  return value?.join("\n") ?? "";
}

function stringListFromTextarea(value: string): string[] {
  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function WinForm({
  projects,
  tasks,
  submitLabel,
  initialValue,
  onSubmit,
  onCancel,
}: WinFormProps) {
  const [title, setTitle] = useState(initialValue?.title ?? "");
  const [date, setDate] = useState(initialValue?.date ?? "");
  const [description, setDescription] = useState(initialValue?.description ?? "");
  const [projectId, setProjectId] = useState(initialValue?.project_id ?? "");
  const [taskId, setTaskId] = useState(initialValue?.task_id ?? "");
  const [category, setCategory] = useState(initialValue?.category ?? "general");
  const [impact, setImpact] = useState(initialValue?.impact ?? "");
  const [outcome, setOutcome] = useState(initialValue?.outcome ?? "");
  const [evidenceLinks, setEvidenceLinks] = useState(
    stringListToTextarea(initialValue?.evidence_links),
  );
  const [tags, setTags] = useState(stringListToTextarea(initialValue?.tags));
  const [reviewSummary, setReviewSummary] = useState(
    initialValue?.review_summary ?? "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedCategory = category.trim() || "general";

    if (!trimmedTitle) {
      setError("Title is required.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onSubmit({
        title: trimmedTitle,
        date: date || undefined,
        description: description.trim() || undefined,
        project_id: projectId || undefined,
        task_id: taskId || undefined,
        category: trimmedCategory,
        impact: impact.trim() || undefined,
        outcome: outcome.trim() || undefined,
        evidence_links: stringListFromTextarea(evidenceLinks),
        tags: stringListFromTextarea(tags),
        review_summary: reviewSummary.trim() || undefined,
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Failed to save win.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="grid gap-3" onSubmit={handleSubmit}>
      <label className="grid gap-1 text-sm">
        <span className="font-medium text-zinc-800">Title</span>
        <input
          className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
      </label>

      <div className="grid gap-3 md:grid-cols-2">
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
          <span className="font-medium text-zinc-800">Category</span>
          <input
            className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            required
          />
        </label>
      </div>

      <label className="grid gap-1 text-sm">
        <span className="font-medium text-zinc-800">Description</span>
        <textarea
          className="min-h-24 rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </label>

      <div className="grid gap-3 md:grid-cols-2">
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

        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Task</span>
          <select
            className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
            value={taskId}
            onChange={(event) => setTaskId(event.target.value)}
          >
            <option value="">No task</option>
            {tasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Impact</span>
          <textarea
            className="min-h-24 rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
            value={impact}
            onChange={(event) => setImpact(event.target.value)}
          />
        </label>

        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Outcome</span>
          <textarea
            className="min-h-24 rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
            value={outcome}
            onChange={(event) => setOutcome(event.target.value)}
          />
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Evidence Links</span>
          <textarea
            className="min-h-24 rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
            value={evidenceLinks}
            onChange={(event) => setEvidenceLinks(event.target.value)}
            placeholder="One URL per line or comma-separated"
          />
        </label>

        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Tags</span>
          <textarea
            className="min-h-24 rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
            value={tags}
            onChange={(event) => setTags(event.target.value)}
            placeholder="Comma-separated or one per line"
          />
        </label>
      </div>

      <label className="grid gap-1 text-sm">
        <span className="font-medium text-zinc-800">Review Summary</span>
        <textarea
          className="min-h-24 rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
          value={reviewSummary}
          onChange={(event) => setReviewSummary(event.target.value)}
        />
      </label>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <div className="flex flex-wrap gap-2">
        <button
          className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-400"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
        {onCancel ? (
          <button
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 transition hover:border-zinc-500 hover:text-zinc-950"
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
