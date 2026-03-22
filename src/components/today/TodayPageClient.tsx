"use client";

import { useEffect, useMemo, useState } from "react";

import {
  createProject,
  createTask,
  deleteProject,
  deleteTask,
  fetchProjects,
  fetchTodayTasks,
  fetchTodayWins,
  updateTaskStatus,
} from "@/components/today/api";
import { CreateProjectForm } from "@/components/today/CreateProjectForm";
import { ProjectsSection } from "@/components/today/ProjectsSection";
import { QuickAddTaskForm } from "@/components/today/QuickAddTaskForm";
import { TaskListSection } from "@/components/today/TaskListSection";
import { type Project, type Task, type Win } from "@/components/today/types";
import { WinsSection } from "@/components/today/WinsSection";
import { ViewNav } from "@/components/navigation/ViewNav";

function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function TodayPageClient() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [wins, setWins] = useState<Win[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingTaskId, setPendingTaskId] = useState<string | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
  const [pendingProjectId, setPendingProjectId] = useState<string | null>(null);
  const todayISO = getTodayISO();

  async function loadTodayData({ background = false }: { background?: boolean } = {}) {
    if (background) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    setError(null);

    try {
      const [taskData, winData, projectData] = await Promise.all([
        fetchTodayTasks(),
        fetchTodayWins(),
        fetchProjects(),
      ]);

      setTasks(taskData);
      setWins(winData);
      setProjects(projectData);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Failed to load today data.",
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    void loadTodayData();
  }, []);

  const overdueTasks = useMemo(
    () =>
      tasks.filter(
        (task) => task.status !== "done" && task.due_date !== null && task.due_date < todayISO,
      ),
    [tasks, todayISO],
  );

  const dueTodayTasks = useMemo(
    () =>
      tasks.filter(
        (task) => task.status !== "done" && task.due_date === todayISO,
      ),
    [tasks, todayISO],
  );

  async function handleCreateTask(input: {
    title: string;
    due_date?: string;
    project_id?: string;
  }) {
    const createdTask = await createTask(input);

    setTasks((current) => {
      const next = [...current, createdTask];
      return next.sort((left, right) => {
        if (left.due_date === right.due_date) {
          return left.created_at.localeCompare(right.created_at);
        }

        if (left.due_date === null) {
          return 1;
        }

        if (right.due_date === null) {
          return -1;
        }

        return left.due_date.localeCompare(right.due_date);
      });
    });

    if (projects.length === 0) {
      void loadTodayData({ background: true });
    }

    return createdTask;
  }

  async function handleUpdateTaskStatus(taskId: string, status: Task["status"]) {
    setPendingTaskId(taskId);

    try {
      const updatedTask = await updateTaskStatus(taskId, status);
      setTasks((current) =>
        current.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
      );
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

  async function handleDeleteTask(taskId: string) {
    setDeletingTaskId(taskId);

    try {
      const deletedTask = await deleteTask(taskId);
      setTasks((current) => current.filter((task) => task.id !== deletedTask.id));
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Failed to delete task.",
      );
    } finally {
      setDeletingTaskId(null);
    }
  }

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
      void loadTodayData({ background: true });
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
      <div className="mx-auto grid w-full max-w-5xl gap-6">
        <header className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.12em] text-zinc-500">
                  PM Workload Manager
                </p>
                <h1 className="mt-1 text-3xl font-semibold">Today</h1>
                <p className="mt-2 text-sm text-zinc-600">
                  Review what is overdue, what is due today, and what wins have been logged.
                </p>
              </div>

              <button
                className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 transition hover:border-zinc-500 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
                type="button"
                onClick={() => void loadTodayData({ background: true })}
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

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="grid gap-6">
            <QuickAddTaskForm
              projects={projects}
              onCreateTask={handleCreateTask}
            />

            {isLoading ? (
              <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
                <p className="text-sm text-zinc-600">Loading today view...</p>
              </section>
            ) : (
              <>
                <TaskListSection
                  title="Overdue Tasks"
                  tasks={overdueTasks}
                  emptyMessage="No overdue tasks."
                  onUpdateTaskStatus={handleUpdateTaskStatus}
                  pendingTaskId={pendingTaskId}
                  onDeleteTask={handleDeleteTask}
                  deletingTaskId={deletingTaskId}
                />
                <TaskListSection
                  title="Due Today"
                  tasks={dueTodayTasks}
                  emptyMessage="No tasks due today."
                  onUpdateTaskStatus={handleUpdateTaskStatus}
                  pendingTaskId={pendingTaskId}
                  onDeleteTask={handleDeleteTask}
                  deletingTaskId={deletingTaskId}
                />
              </>
            )}
          </div>

          <div className="grid gap-6">
            <CreateProjectForm onCreateProject={handleCreateProject} />
            <ProjectsSection
              projects={projects}
              onDeleteProject={handleDeleteProject}
              pendingProjectId={pendingProjectId}
            />
            {isLoading ? (
              <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
                <p className="text-sm text-zinc-600">Loading wins...</p>
              </section>
            ) : (
              <WinsSection wins={wins} />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
