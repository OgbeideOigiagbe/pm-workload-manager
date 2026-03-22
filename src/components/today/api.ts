import {
  type ProjectDetail,
  type Project,
  type Task,
  type TaskDetail,
  type Win,
  type WinDetail,
} from "@/components/today/types";
import { parseClientApiResponse } from "@/lib/clientApi";

async function fetchTasksByRange(
  range: "today" | "week",
  date?: string,
): Promise<Task[]> {
  const searchParams = new URLSearchParams({ range });

  if (date) {
    searchParams.set("date", date);
  }

  const response = await fetch(`/api/tasks?${searchParams.toString()}`);
  return parseClientApiResponse<Task[]>(response);
}

async function fetchWinsByRange(
  range: "today" | "week",
  date?: string,
): Promise<Win[]> {
  const searchParams = new URLSearchParams({ range });

  if (date) {
    searchParams.set("date", date);
  }

  const response = await fetch(`/api/wins?${searchParams.toString()}`);
  return parseClientApiResponse<Win[]>(response);
}

export async function fetchTodayTasks(): Promise<Task[]> {
  return fetchTasksByRange("today");
}

export async function fetchTodayWins(): Promise<Win[]> {
  return fetchWinsByRange("today");
}

export async function fetchWeekTasks(date: string): Promise<Task[]> {
  return fetchTasksByRange("week", date);
}

export async function fetchWeekWins(date: string): Promise<Win[]> {
  return fetchWinsByRange("week", date);
}

export async function fetchProjects(): Promise<Project[]> {
  const response = await fetch("/api/projects");
  return parseClientApiResponse<Project[]>(response);
}

export async function fetchAllTasks(): Promise<Task[]> {
  const response = await fetch("/api/tasks");
  return parseClientApiResponse<Task[]>(response);
}

export async function fetchTaskById(id: string): Promise<TaskDetail> {
  const response = await fetch(`/api/tasks/${id}`);
  return parseClientApiResponse<TaskDetail>(response);
}

export async function createTask(input: {
  title: string;
  due_date?: string;
  project_id?: string;
  status?: "not_started" | "in_progress" | "done";
}): Promise<Task> {
  const response = await fetch("/api/tasks", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  return parseClientApiResponse<Task>(response);
}

export async function updateTaskStatus(
  id: string,
  status: "not_started" | "in_progress" | "done",
): Promise<Task> {
  return updateTask(id, { status });
}

export async function updateTask(
  id: string,
  input: {
    title?: string;
    due_date?: string | null;
    status?: "not_started" | "in_progress" | "done";
    priority?: "p0" | "p1" | "p2" | "p3" | null;
    project_id?: string | null;
    notes?: string | null;
  },
): Promise<Task> {
  const response = await fetch(`/api/tasks/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  return parseClientApiResponse<Task>(response);
}

export async function deleteTask(id: string): Promise<Task> {
  const response = await fetch(`/api/tasks/${id}`, {
    method: "DELETE",
  });

  return parseClientApiResponse<Task>(response);
}

export async function createProject(input: {
  name: string;
  description?: string;
  target_end_date?: string;
}): Promise<Project> {
  const response = await fetch("/api/projects", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  return parseClientApiResponse<Project>(response);
}

export async function fetchProjectById(id: string): Promise<ProjectDetail> {
  const response = await fetch(`/api/projects/${id}`);
  return parseClientApiResponse<ProjectDetail>(response);
}

export async function updateProject(
  id: string,
  input: {
    name?: string;
    description?: string | null;
    status?: "active" | "on_hold" | "done";
    start_date?: string | null;
    target_end_date?: string | null;
    project_notes?: string | null;
  },
): Promise<Project> {
  const response = await fetch(`/api/projects/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  return parseClientApiResponse<Project>(response);
}

export async function deleteProject(id: string): Promise<Project> {
  const response = await fetch(`/api/projects/${id}`, {
    method: "DELETE",
  });

  return parseClientApiResponse<Project>(response);
}

export async function createWin(input: {
  title: string;
  date?: string;
  project_id?: string;
  task_id?: string;
  description?: string;
  category?: string;
  impact?: string;
  outcome?: string;
  evidence_links?: string[];
  tags?: string[];
  review_summary?: string;
}): Promise<Win> {
  const response = await fetch("/api/wins", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  return parseClientApiResponse<Win>(response);
}

export async function fetchWins(filters?: {
  date_from?: string;
  date_to?: string;
  project_id?: string;
  category?: string;
  search?: string;
}): Promise<Win[]> {
  const searchParams = new URLSearchParams();

  if (filters?.date_from) {
    searchParams.set("date_from", filters.date_from);
  }

  if (filters?.date_to) {
    searchParams.set("date_to", filters.date_to);
  }

  if (filters?.project_id) {
    searchParams.set("project_id", filters.project_id);
  }

  if (filters?.category) {
    searchParams.set("category", filters.category);
  }

  if (filters?.search) {
    searchParams.set("search", filters.search);
  }

  const suffix = searchParams.toString();
  const response = await fetch(`/api/wins${suffix ? `?${suffix}` : ""}`);
  return parseClientApiResponse<Win[]>(response);
}

export async function fetchWinById(id: string): Promise<WinDetail> {
  const response = await fetch(`/api/wins/${id}`);
  return parseClientApiResponse<WinDetail>(response);
}

export async function updateWin(
  id: string,
  input: {
    title?: string;
    date?: string | null;
    description?: string | null;
    project_id?: string | null;
    task_id?: string | null;
    category?: string;
    impact?: string | null;
    outcome?: string | null;
    evidence_links?: string[];
    tags?: string[];
    review_summary?: string | null;
  },
): Promise<Win> {
  const response = await fetch(`/api/wins/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  return parseClientApiResponse<Win>(response);
}

export async function deleteWin(id: string): Promise<Win> {
  const response = await fetch(`/api/wins/${id}`, {
    method: "DELETE",
  });

  return parseClientApiResponse<Win>(response);
}
