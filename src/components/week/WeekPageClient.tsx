"use client";

import { useEffect, useMemo, useState } from "react";

import { ViewNav } from "@/components/navigation/ViewNav";
import {
  createWin,
  fetchProjects,
  fetchWeekTasks,
  fetchWeekWins,
  updateTaskStatus,
} from "@/components/today/api";
import { TaskListSection } from "@/components/today/TaskListSection";
import { type Project, type Task, type Win } from "@/components/today/types";
import { WinsSection } from "@/components/today/WinsSection";
import { QuickAddWinForm } from "@/components/week/QuickAddWinForm";
import { type WeekDay, WeekSwimlaneBoard } from "@/components/week/WeekSwimlaneBoard";
import { WeekSummaryCards } from "@/components/week/WeekSummaryCards";

function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDays(dateISO: string, days: number): string {
  const next = new Date(`${dateISO}T00:00:00.000Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

function getDateOnlyFromTimestamp(value: string | null): string | null {
  if (!value) {
    return null;
  }

  return new Date(value).toISOString().slice(0, 10);
}

function getWeekBounds(referenceDate: string): { startISO: string; endISO: string } {
  const reference = new Date(`${referenceDate}T00:00:00.000Z`);
  const dayOfWeek = reference.getUTCDay();
  const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const start = new Date(reference.getTime());
  start.setUTCDate(start.getUTCDate() - daysFromMonday);
  const end = new Date(start.getTime());
  end.setUTCDate(end.getUTCDate() + 6);

  return {
    startISO: start.toISOString().slice(0, 10),
    endISO: end.toISOString().slice(0, 10),
  };
}

function formatWeekRangeLabel(startISO: string, endISO: string): string {
  const start = new Date(`${startISO}T00:00:00.000Z`);
  const end = new Date(`${endISO}T00:00:00.000Z`);

  const startLabel = start.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  const endLabel = end.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

  return `${startLabel} - ${endLabel}`;
}

function getWeekDays(referenceDate: string): WeekDay[] {
  const { startISO } = getWeekBounds(referenceDate);
  const start = new Date(`${startISO}T00:00:00.000Z`);

  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(start.getTime());
    day.setUTCDate(day.getUTCDate() + index);

    return {
      label: day.toLocaleDateString("en-US", {
        weekday: "short",
        timeZone: "UTC",
      }),
      dateISO: day.toISOString().slice(0, 10),
      dayNumber: day.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
    };
  });
}

export function WeekPageClient() {
  const currentDateISO = getTodayISO();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [wins, setWins] = useState<Win[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingTaskId, setPendingTaskId] = useState<string | null>(null);
  const [selectedReferenceDate, setSelectedReferenceDate] = useState(currentDateISO);
  const weekBounds = getWeekBounds(selectedReferenceDate);
  const weekDays = getWeekDays(selectedReferenceDate);
  const weekRangeLabel = formatWeekRangeLabel(
    weekBounds.startISO,
    weekBounds.endISO,
  );

  async function loadWeekData(
    referenceDate: string,
    { background = false }: { background?: boolean } = {},
  ) {
    if (background) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    setError(null);

    try {
      const [taskData, winData, projectData] = await Promise.all([
        fetchWeekTasks(referenceDate),
        fetchWeekWins(referenceDate),
        fetchProjects(),
      ]);

      setTasks(taskData);
      setWins(winData);
      setProjects(projectData);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Failed to load week data.",
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    void loadWeekData(selectedReferenceDate);
  }, [selectedReferenceDate]);

  const overdueTasks = useMemo(
    () =>
      tasks.filter(
        (task) =>
          task.status !== "done" &&
          task.due_date !== null &&
          task.due_date < selectedReferenceDate,
      ),
    [selectedReferenceDate, tasks],
  );

  const dueThisWeekTasks = useMemo(
    () =>
      tasks.filter(
        (task) =>
          task.status !== "done" &&
          task.due_date !== null &&
          task.due_date >= weekBounds.startISO &&
          task.due_date <= weekBounds.endISO,
      ),
    [tasks, weekBounds.endISO, weekBounds.startISO],
  );

  const completedThisWeekTasks = useMemo(
    () =>
      tasks.filter((task) => {
        const completedDate = getDateOnlyFromTimestamp(task.completed_at);

        return (
          task.status === "done" &&
          completedDate !== null &&
          completedDate >= weekBounds.startISO &&
          completedDate <= weekBounds.endISO
        );
      }),
    [tasks, weekBounds.endISO, weekBounds.startISO],
  );

  const projectNamesById = useMemo(
    () =>
      Object.fromEntries(
        projects.map((project) => [project.id, project.name]),
      ) as Record<string, string>,
    [projects],
  );

  const boardTasksByDay = useMemo(() => {
    const grouped = Object.fromEntries(
      weekDays.map((day) => [day.dateISO, [] as Task[]]),
    ) as Record<string, Task[]>;

    for (const task of dueThisWeekTasks) {
      if (!task.due_date) {
        continue;
      }

      grouped[task.due_date]?.push(task);
    }

    return grouped;
  }, [dueThisWeekTasks, weekDays]);

  async function handleUpdateTaskStatus(taskId: string, status: Task["status"]) {
    setPendingTaskId(taskId);

    try {
      await updateTaskStatus(taskId, status);
      await loadWeekData(selectedReferenceDate, { background: true });
    } catch (markError) {
      setError(
        markError instanceof Error
          ? markError.message
          : "Failed to update task.",
      );
    } finally {
      setPendingTaskId(null);
    }
  }

  async function handleCreateWin(input: {
    title: string;
    date?: string;
    project_id?: string;
  }) {
    const createdWin = await createWin(input);
    await loadWeekData(selectedReferenceDate, { background: true });
    return createdWin;
  }

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900">
      <div className="mx-auto grid w-full max-w-7xl gap-6">
        <header className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.12em] text-zinc-500">
                  PM Workload Manager
                </p>
                <h1 className="mt-1 text-3xl font-semibold">Week</h1>
                <p className="mt-2 text-sm text-zinc-600">
                  Plan the week in daily swimlanes, keep overdue work visible, and log wins as they happen.
                </p>
                <p className="mt-2 text-sm font-medium text-zinc-800">
                  {weekRangeLabel}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 transition hover:border-zinc-500 hover:text-zinc-950"
                  type="button"
                  onClick={() =>
                    setSelectedReferenceDate((current) => addDays(current, -7))
                  }
                >
                  Previous Week
                </button>
                <button
                  className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 transition hover:border-zinc-500 hover:text-zinc-950"
                  type="button"
                  onClick={() =>
                    setSelectedReferenceDate((current) => addDays(current, 7))
                  }
                >
                  Next Week
                </button>
                <button
                  className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 transition hover:border-zinc-500 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
                  type="button"
                  onClick={() => setSelectedReferenceDate(currentDateISO)}
                  disabled={selectedReferenceDate === currentDateISO}
                >
                  Today
                </button>
                <button
                  className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 transition hover:border-zinc-500 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
                  type="button"
                  onClick={() => void loadWeekData(selectedReferenceDate, { background: true })}
                  disabled={isRefreshing}
                >
                  {isRefreshing ? "Refreshing..." : "Refresh"}
                </button>
              </div>
            </div>

            <ViewNav />
          </div>
        </header>

        <WeekSummaryCards
          overdueCount={overdueTasks.length}
          dueThisWeekCount={dueThisWeekTasks.length}
          completedThisWeekCount={completedThisWeekTasks.length}
          winsThisWeekCount={wins.length}
        />

        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <div className="grid gap-6 xl:grid-cols-[1.45fr_0.75fr]">
          <div>
            {isLoading ? (
              <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
                <p className="text-sm text-zinc-600">Loading week board...</p>
              </section>
            ) : (
              <WeekSwimlaneBoard
                days={weekDays}
                tasksByDay={boardTasksByDay}
                projectNamesById={projectNamesById}
                onUpdateTaskStatus={handleUpdateTaskStatus}
                pendingTaskId={pendingTaskId}
              />
            )}
          </div>

          <div className="grid gap-6">
            <QuickAddWinForm
              projects={projects}
              todayISO={currentDateISO}
              onCreateWin={handleCreateWin}
            />

            {isLoading ? (
              <>
                <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
                  <p className="text-sm text-zinc-600">Loading overdue tasks...</p>
                </section>
                <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
                  <p className="text-sm text-zinc-600">Loading completed tasks...</p>
                </section>
                <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
                  <p className="text-sm text-zinc-600">Loading week wins...</p>
                </section>
              </>
            ) : (
              <>
                <TaskListSection
                  title="Overdue Tasks"
                  tasks={overdueTasks}
                  emptyMessage="No overdue tasks."
                  projectNamesById={projectNamesById}
                  onUpdateTaskStatus={handleUpdateTaskStatus}
                  pendingTaskId={pendingTaskId}
                />
                <TaskListSection
                  title="Completed This Week"
                  tasks={completedThisWeekTasks}
                  emptyMessage="No completed tasks logged this week."
                  projectNamesById={projectNamesById}
                />
                <WinsSection
                  wins={wins}
                  title="Wins Logged This Week"
                  emptyMessage="No wins logged this week."
                />
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
