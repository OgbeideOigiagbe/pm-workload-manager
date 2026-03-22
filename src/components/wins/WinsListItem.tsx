"use client";

import Link from "next/link";
import { useState } from "react";

import { type Project, type Task, type Win } from "@/components/today/types";
import { WinForm } from "@/components/wins/WinForm";

type WinsListItemProps = {
  win: Win;
  projectName?: string;
  projects: Project[];
  tasks: Task[];
  onUpdate: (
    id: string,
    input: {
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
    },
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  isDeleting?: boolean;
};

export function WinsListItem({
  win,
  projectName,
  projects,
  tasks,
  onUpdate,
  onDelete,
  isDeleting,
}: WinsListItemProps) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <article className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold text-zinc-900">{win.title}</h3>
            <span className="rounded bg-zinc-100 px-2 py-1 text-xs text-zinc-700">
              {win.category}
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-600">
            {win.date}
            {projectName ? ` • ${projectName}` : ""}
          </p>
          {win.description ? (
            <p className="mt-2 text-sm text-zinc-700">{win.description}</p>
          ) : null}
          {Array.isArray(win.tags) && win.tags.length > 0 ? (
            <p className="mt-2 text-xs text-zinc-600">
              Tags: {win.tags.join(", ")}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 transition hover:border-zinc-500 hover:text-zinc-950"
            type="button"
            onClick={() => setIsEditing((current) => !current)}
          >
            {isEditing ? "Close" : "Edit"}
          </button>
          <Link
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 transition hover:border-zinc-500 hover:text-zinc-950"
            href={`/wins/${win.id}`}
          >
            Open
          </Link>
          <button
            className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:border-red-400 hover:text-red-900 disabled:cursor-not-allowed disabled:opacity-50"
            type="button"
            onClick={() => void onDelete(win.id)}
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>

      {isEditing ? (
        <div className="mt-4 border-t border-zinc-200 pt-4">
          <WinForm
            key={`${win.id}-${win.updated_at}`}
            projects={projects}
            tasks={tasks}
            submitLabel="Save Changes"
            initialValue={win}
            onSubmit={async (input) => {
              await onUpdate(win.id, input);
              setIsEditing(false);
            }}
            onCancel={() => setIsEditing(false)}
          />
        </div>
      ) : null}
    </article>
  );
}
