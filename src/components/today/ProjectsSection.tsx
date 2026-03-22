"use client";

import Link from "next/link";

import { type Project } from "@/components/today/types";

type ProjectsSectionProps = {
  projects: Project[];
  onDeleteProject: (projectId: string) => Promise<void>;
  pendingProjectId?: string | null;
};

function getProjectMeta(project: Project): string {
  return `${project.done_tasks}/${project.total_tasks} tasks done • ${project.percent_done}% complete`;
}

export function ProjectsSection({
  projects,
  onDeleteProject,
  pendingProjectId,
}: ProjectsSectionProps) {
  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-zinc-900">Projects</h2>
        <span className="text-sm text-zinc-500">{projects.length}</span>
      </div>

      {projects.length === 0 ? (
        <p className="text-sm text-zinc-600">No projects created yet.</p>
      ) : (
        <ul className="grid gap-3">
          {projects.map((project) => {
            const isPending = pendingProjectId === project.id;

            return (
              <li
                key={project.id}
                className="rounded-md border border-zinc-200 px-3 py-3"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0">
                    <Link
                      className="font-medium text-zinc-900 underline-offset-4 hover:underline"
                      href={`/projects/${project.id}`}
                    >
                      {project.name}
                    </Link>
                    <p className="mt-1 text-sm text-zinc-600">
                      {project.status.replace("_", " ")} • {getProjectMeta(project)}
                    </p>
                    {project.target_end_date ? (
                      <p className="mt-1 text-sm text-zinc-600">
                        Target end: {project.target_end_date}
                      </p>
                    ) : null}
                    {project.description ? (
                      <p className="mt-2 text-sm text-zinc-600">
                        {project.description}
                      </p>
                    ) : null}
                  </div>

                  <button
                    className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:border-red-400 hover:text-red-900 disabled:cursor-not-allowed disabled:opacity-50"
                    type="button"
                    onClick={() => void onDeleteProject(project.id)}
                    disabled={isPending}
                  >
                    {isPending ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
