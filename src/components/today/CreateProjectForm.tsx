"use client";

import { useState } from "react";

import { type Project } from "@/components/today/types";

type CreateProjectFormProps = {
  onCreateProject: (input: {
    name: string;
    description?: string;
    target_end_date?: string;
  }) => Promise<Project>;
};

export function CreateProjectForm({
  onCreateProject,
}: CreateProjectFormProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [targetEndDate, setTargetEndDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Project name is required.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onCreateProject({
        name: trimmedName,
        description: description.trim() || undefined,
        target_end_date: targetEndDate || undefined,
      });

      setName("");
      setDescription("");
      setTargetEndDate("");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Failed to create project.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
      <div className="mb-3">
        <h2 className="text-lg font-semibold text-zinc-900">Create Project</h2>
        <p className="text-sm text-zinc-600">
          Add a project so tasks can be grouped under active workstreams.
        </p>
      </div>

      <form className="grid gap-3" onSubmit={handleSubmit}>
        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Name</span>
          <input
            className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ads self-serve"
            required
          />
        </label>

        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Description</span>
          <textarea
            className="min-h-24 rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Optional context for the project"
          />
        </label>

        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Target End Date</span>
          <input
            className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
            type="date"
            value={targetEndDate}
            onChange={(event) => setTargetEndDate(event.target.value)}
          />
        </label>

        {error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : null}

        <button
          className="w-full rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-400"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating..." : "Create Project"}
        </button>
      </form>
    </section>
  );
}
