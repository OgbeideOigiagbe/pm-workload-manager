"use client";

import { useEffect, useMemo, useState } from "react";

import { ViewNav } from "@/components/navigation/ViewNav";
import {
  createTask,
  deleteTask,
  fetchAllTasks,
  fetchProjects,
  updateTaskStatus,
} from "@/components/today/api";
import { QuickAddTaskForm } from "@/components/today/QuickAddTaskForm";
import { TaskListSection } from "@/components/today/TaskListSection";
import { type Project, type Task } from "@/components/today/types";

function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((left, right) => {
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
}

export function TasksPageClient() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingTaskId, setPendingTaskId] = useState<string | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);

  async function loadTasksPage({
    background = false,
  }: { background?: boolean } = {}) {
    if (background) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    setError(null);

    try {
      const [taskData, projectData] = await Promise.all([
        fetchAllTasks(),
        fetchProjects(),
      ]);

      setTasks(sortTasks(taskData));
      setProjects(projectData);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Failed to load tasks.",
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    void loadTasksPage();
  }, []);

  const projectNamesById = useMemo(
    () =>
      Object.fromEntries(
        projects.map((project) => [project.id, project.name]),
      ) as Record<string, string>,
    [projects],
  );

  const notStartedTasks = useMemo(
    () => tasks.filter((task) => task.status === "not_started"),
    [tasks],
  );

  const inProgressTasks = useMemo(
    () => tasks.filter((task) => task.status === "in_progress"),
    [tasks],
  );

  const completedTasks = useMemo(
    () => tasks.filter((task) => task.status === "done"),
    [tasks],
  );

  async function handleCreateTask(input: {
    title: string;
    due_date?: string;
    project_id?: string;
  }) {
    const createdTask = await createTask(input);

    setTasks((current) => sortTasks([...current, createdTask]));

    if (projects.length === 0) {
      void loadTasksPage({ background: true });
    }

    return createdTask;
  }

  async function handleUpdateTaskStatus(taskId: string, status: Task["status"]) {
    setPendingTaskId(taskId);

    try {
      const updatedTask = await updateTaskStatus(taskId, status);
      setTasks((current) =>
        sortTasks(
          current.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
        ),
      );
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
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
                <h1 className="mt-1 text-3xl font-semibold">Tasks</h1>
                <p className="mt-2 text-sm text-zinc-600">
                  Review the full task list and move work across the current task states.
                </p>
              </div>

              <button
                className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 transition hover:border-zinc-500 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
                type="button"
                onClick={() => void loadTasksPage({ background: true })}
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
          <QuickAddTaskForm
            projects={projects}
            onCreateTask={handleCreateTask}
          />

          <section className="grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
              <p className="text-sm text-zinc-500">Not Started</p>
              <p className="mt-1 text-2xl font-semibold">{notStartedTasks.length}</p>
            </div>
            <div className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
              <p className="text-sm text-zinc-500">In Progress</p>
              <p className="mt-1 text-2xl font-semibold">{inProgressTasks.length}</p>
            </div>
            <div className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
              <p className="text-sm text-zinc-500">Completed</p>
              <p className="mt-1 text-2xl font-semibold">{completedTasks.length}</p>
            </div>
          </section>
        </div>

        {isLoading ? (
          <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
            <p className="text-sm text-zinc-600">Loading tasks...</p>
          </section>
        ) : (
          <div className="grid gap-6">
            <TaskListSection
              title="Not Started"
              tasks={notStartedTasks}
              emptyMessage="No tasks in not started."
              projectNamesById={projectNamesById}
              onUpdateTaskStatus={handleUpdateTaskStatus}
              onDeleteTask={handleDeleteTask}
              pendingTaskId={pendingTaskId}
              deletingTaskId={deletingTaskId}
            />
            <TaskListSection
              title="In Progress"
              tasks={inProgressTasks}
              emptyMessage="No tasks in progress."
              projectNamesById={projectNamesById}
              onUpdateTaskStatus={handleUpdateTaskStatus}
              onDeleteTask={handleDeleteTask}
              pendingTaskId={pendingTaskId}
              deletingTaskId={deletingTaskId}
            />
            <TaskListSection
              title="Completed"
              tasks={completedTasks}
              emptyMessage="No completed tasks."
              projectNamesById={projectNamesById}
              onUpdateTaskStatus={handleUpdateTaskStatus}
              onDeleteTask={handleDeleteTask}
              pendingTaskId={pendingTaskId}
              deletingTaskId={deletingTaskId}
            />
          </div>
        )}
      </div>
    </main>
  );
}
