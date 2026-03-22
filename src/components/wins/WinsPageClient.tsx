"use client";

import { useEffect, useState } from "react";

import { ViewNav } from "@/components/navigation/ViewNav";
import {
  createWin,
  deleteWin,
  fetchAllTasks,
  fetchProjects,
  fetchWins,
  updateWin,
} from "@/components/today/api";
import { type Project, type Task, type Win } from "@/components/today/types";
import { WinForm } from "@/components/wins/WinForm";
import { WinsFilterValues, WinsFilters } from "@/components/wins/WinsFilters";
import { WinsListItem } from "@/components/wins/WinsListItem";

const EMPTY_FILTERS: WinsFilterValues = {
  dateFrom: "",
  dateTo: "",
  projectId: "",
  category: "",
  search: "",
};

export function WinsPageClient() {
  const [wins, setWins] = useState<Win[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filters, setFilters] = useState<WinsFilterValues>(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<WinsFilterValues>(EMPTY_FILTERS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingWinId, setDeletingWinId] = useState<string | null>(null);

  async function loadWinsPage(nextFilters: WinsFilterValues) {
    setIsLoading(true);
    setError(null);

    try {
      const [winData, projectData, taskData] = await Promise.all([
        fetchWins({
          date_from: nextFilters.dateFrom || undefined,
          date_to: nextFilters.dateTo || undefined,
          project_id: nextFilters.projectId || undefined,
          category: nextFilters.category || undefined,
          search: nextFilters.search || undefined,
        }),
        fetchProjects(),
        fetchAllTasks(),
      ]);

      setWins(winData);
      setProjects(projectData);
      setTasks(taskData);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Failed to load wins.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadWinsPage(appliedFilters);
  }, [appliedFilters]);

  async function handleCreateWin(input: {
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
  }) {
    await createWin(input);
    await loadWinsPage(appliedFilters);
  }

  async function handleUpdateWin(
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
  ) {
    await updateWin(id, input);
    await loadWinsPage(appliedFilters);
  }

  async function handleDeleteWin(id: string) {
    setDeletingWinId(id);

    try {
      await deleteWin(id);
      await loadWinsPage(appliedFilters);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Failed to delete win.",
      );
    } finally {
      setDeletingWinId(null);
    }
  }

  const projectNamesById = Object.fromEntries(
    projects.map((project) => [project.id, project.name]),
  ) as Record<string, string>;

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900">
      <div className="mx-auto grid w-full max-w-6xl gap-6">
        <header className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.12em] text-zinc-500">
                PM Workload Manager
              </p>
              <h1 className="mt-1 text-3xl font-semibold">Wins</h1>
              <p className="mt-2 text-sm text-zinc-600">
                Track concrete outcomes, keep supporting evidence nearby, and curate wins for future reviews.
              </p>
            </div>
            <ViewNav />
          </div>
        </header>

        <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
          <div className="mb-3">
            <h2 className="text-lg font-semibold text-zinc-900">Create Win</h2>
            <p className="text-sm text-zinc-600">
              Add a new win with enough context to be useful later.
            </p>
          </div>

          <WinForm
            projects={projects}
            tasks={tasks}
            submitLabel="Create Win"
            onSubmit={handleCreateWin}
          />
        </section>

        <WinsFilters
          projects={projects}
          value={filters}
          onChange={setFilters}
          onApply={() => setAppliedFilters(filters)}
          onClear={() => {
            setFilters(EMPTY_FILTERS);
            setAppliedFilters(EMPTY_FILTERS);
          }}
        />

        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <section className="grid gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-zinc-900">Wins List</h2>
            <span className="text-sm text-zinc-600">{wins.length} results</span>
          </div>

          {isLoading ? (
            <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
              <p className="text-sm text-zinc-600">Loading wins...</p>
            </section>
          ) : wins.length === 0 ? (
            <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
              <p className="text-sm text-zinc-600">
                No wins match the current filters.
              </p>
            </section>
          ) : (
            wins.map((win) => (
              <WinsListItem
                key={win.id}
                win={win}
                projectName={win.project_id ? projectNamesById[win.project_id] : undefined}
                projects={projects}
                tasks={tasks}
                onUpdate={handleUpdateWin}
                onDelete={handleDeleteWin}
                isDeleting={deletingWinId === win.id}
              />
            ))
          )}
        </section>
      </div>
    </main>
  );
}
