"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  deleteWin,
  fetchAllTasks,
  fetchProjects,
  fetchWinById,
  updateWin,
} from "@/components/today/api";
import { ViewNav } from "@/components/navigation/ViewNav";
import { type Project, type Task, type WinDetail } from "@/components/today/types";
import { WinForm } from "@/components/wins/WinForm";

type WinDetailPageClientProps = {
  id: string;
};

async function fetchWinDetailPageData(id: string): Promise<{
  win: WinDetail;
  projects: Project[];
  tasks: Task[];
}> {
  const [winData, projectData, taskData] = await Promise.all([
    fetchWinById(id),
    fetchProjects(),
    fetchAllTasks(),
  ]);

  return {
    win: winData,
    projects: projectData,
    tasks: taskData,
  };
}

export function WinDetailPageClient({ id }: WinDetailPageClientProps) {
  const router = useRouter();
  const [win, setWin] = useState<WinDetail | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadDetail() {
    setIsLoading(true);
    setError(null);

    try {
      const { win: winData, projects: projectData, tasks: taskData } =
        await fetchWinDetailPageData(id);

      setWin(winData);
      setProjects(projectData);
      setTasks(taskData);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Failed to load win.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let isCancelled = false;

    setIsLoading(true);
    setError(null);

    void (async () => {
      try {
        const { win: winData, projects: projectData, tasks: taskData } =
          await fetchWinDetailPageData(id);

        if (isCancelled) {
          return;
        }

        setWin(winData);
        setProjects(projectData);
        setTasks(taskData);
      } catch (loadError) {
        if (isCancelled) {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Failed to load win.",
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

  async function handleUpdate(input: {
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
    await updateWin(id, input);
    await loadDetail();
  }

  async function handleDelete() {
    setIsDeleting(true);

    try {
      await deleteWin(id);
      router.push("/wins");
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Failed to delete win.",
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
                  href="/wins"
                >
                  Back to wins
                </Link>
                <h1 className="mt-2 text-3xl font-semibold">
                  {win?.title ?? "Win Detail"}
                </h1>
                <p className="mt-2 text-sm text-zinc-600">
                  Keep this entry rich enough to reuse during performance reviews and status writeups.
                </p>
              </div>

              <button
                className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:border-red-400 hover:text-red-900 disabled:cursor-not-allowed disabled:opacity-50"
                type="button"
                onClick={() => void handleDelete()}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete Win"}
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

        {isLoading ? (
          <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
            <p className="text-sm text-zinc-600">Loading win detail...</p>
          </section>
        ) : win ? (
          <>
            <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-zinc-500">Linked Project</p>
                  <p className="mt-1 text-sm text-zinc-900">
                    {win.project ? `${win.project.name} (${win.project.status})` : "None"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-500">Linked Task</p>
                  <p className="mt-1 text-sm text-zinc-900">
                    {win.task ? `${win.task.title} (${win.task.status})` : "None"}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
              <div className="mb-3">
                <h2 className="text-lg font-semibold text-zinc-900">Edit Win</h2>
                <p className="text-sm text-zinc-600">
                  Update the narrative, evidence, and outcome details over time.
                </p>
              </div>

              <WinForm
                key={`${win.id}-${win.updated_at}`}
                projects={projects}
                tasks={tasks}
                submitLabel="Save Win"
                initialValue={win}
                onSubmit={handleUpdate}
              />
            </section>
          </>
        ) : (
          <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
            <p className="text-sm text-zinc-600">Win not found.</p>
          </section>
        )}
      </div>
    </main>
  );
}
