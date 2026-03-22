"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { ViewNav } from "@/components/navigation/ViewNav";
import {
  createProject,
  deleteProject,
  fetchProjects,
} from "@/components/today/api";
import { CreateProjectForm } from "@/components/today/CreateProjectForm";
import { type Project } from "@/components/today/types";

function formatProjectStatus(status: Project["status"]): string {
  return status.replace("_", " ");
}

function getNotesPreview(notes: string | null): string | null {
  if (!notes) {
    return null;
  }

  return notes.length > 180 ? `${notes.slice(0, 180)}...` : notes;
}

export function ProjectsPageClient() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pendingProjectId, setPendingProjectId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadProjects({
    background = false,
  }: { background?: boolean } = {}) {
    if (background) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    setError(null);

    try {
      const projectData = await fetchProjects();
      setProjects(projectData);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Failed to load projects.",
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    void loadProjects();
  }, []);

  const activeProjects = useMemo(
    () => projects.filter((project) => project.status === "active").length,
    [projects],
  );

  const onHoldProjects = useMemo(
    () => projects.filter((project) => project.status === "on_hold").length,
    [projects],
  );

  const doneProjects = useMemo(
    () => projects.filter((project) => project.status === "done").length,
    [projects],
  );

  async function handleCreateProject(input: {
    name: string;
    description?: string;
    target_end_date?: string;
  }) {
    const createdProject = await createProject(input);

    setProjects((current) => [
      {
        ...createdProject,
        total_tasks: 0,
        done_tasks: 0,
        percent_done: 0,
        project_notes: null,
      },
      ...current,
    ]);

    return createdProject;
  }

  async function handleDeleteProject(projectId: string) {
    setPendingProjectId(projectId);

    try {
      const deletedProject = await deleteProject(projectId);
      setProjects((current) =>
        current.filter((project) => project.id !== deletedProject.id),
      );
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Failed to delete project.",
      );
    } finally {
      setPendingProjectId(null);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900">
      <div className="mx-auto grid w-full max-w-6xl gap-6">
        <header className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.12em] text-zinc-500">
                  PM Workload Manager
                </p>
                <h1 className="mt-1 text-3xl font-semibold">Projects</h1>
                <p className="mt-2 text-sm text-zinc-600">
                  Review all projects in one place, including progress, dates, context, and links into project detail.
                </p>
              </div>

              <button
                className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 transition hover:border-zinc-500 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
                type="button"
                onClick={() => void loadProjects({ background: true })}
                disabled={isRefreshing}
              >
                {isRefreshing ? "Refreshing..." : "Refresh"}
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

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <CreateProjectForm onCreateProject={handleCreateProject} />

          <section className="grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
              <p className="text-sm text-zinc-500">Active</p>
              <p className="mt-1 text-2xl font-semibold">{activeProjects}</p>
            </div>
            <div className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
              <p className="text-sm text-zinc-500">On Hold</p>
              <p className="mt-1 text-2xl font-semibold">{onHoldProjects}</p>
            </div>
            <div className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
              <p className="text-sm text-zinc-500">Done</p>
              <p className="mt-1 text-2xl font-semibold">{doneProjects}</p>
            </div>
          </section>
        </div>

        {isLoading ? (
          <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
            <p className="text-sm text-zinc-600">Loading projects...</p>
          </section>
        ) : projects.length === 0 ? (
          <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
            <p className="text-sm text-zinc-600">No projects created yet.</p>
          </section>
        ) : (
          <div className="grid gap-4">
            {projects.map((project) => {
              const isPending = pendingProjectId === project.id;
              const notesPreview = getNotesPreview(project.project_notes);

              return (
                <article
                  key={project.id}
                  className="rounded-lg border border-black/10 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 space-y-3">
                      <div>
                        <Link
                          className="text-xl font-semibold text-zinc-900 underline-offset-4 hover:text-zinc-700 hover:underline"
                          href={`/projects/${project.id}`}
                        >
                          {project.name}
                        </Link>
                        <p className="mt-1 text-sm text-zinc-600">
                          {formatProjectStatus(project.status)} • {project.done_tasks}/{project.total_tasks} tasks done • {project.percent_done}% complete
                        </p>
                      </div>

                      <div className="grid gap-2 text-sm text-zinc-600 md:grid-cols-2">
                        <p>Start date: {project.start_date ?? "Not set"}</p>
                        <p>Target end: {project.target_end_date ?? "Not set"}</p>
                      </div>

                      {project.description ? (
                        <p className="text-sm text-zinc-700">{project.description}</p>
                      ) : null}

                      {notesPreview ? (
                        <div className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-3">
                          <p className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-500">
                            Key Project Context
                          </p>
                          <p className="mt-2 text-sm text-zinc-700">{notesPreview}</p>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 transition hover:border-zinc-500 hover:text-zinc-950"
                        href={`/projects/${project.id}`}
                      >
                        Open Project
                      </Link>
                      <button
                        className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:border-red-400 hover:text-red-900 disabled:cursor-not-allowed disabled:opacity-50"
                        type="button"
                        onClick={() => void handleDeleteProject(project.id)}
                        disabled={isPending}
                      >
                        {isPending ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
