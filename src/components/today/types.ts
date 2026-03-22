export type TaskStatus = "not_started" | "in_progress" | "done";
export type TaskPriority = "p0" | "p1" | "p2" | "p3";

export type Task = {
  id: string;
  title: string;
  notes: string | null;
  status: TaskStatus;
  priority: TaskPriority | null;
  due_date: string | null;
  project_id: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type TaskDetail = Task & {
  project: LinkedProject | null;
};

export type Win = {
  id: string;
  title: string;
  description: string | null;
  date: string;
  project_id: string | null;
  task_id: string | null;
  category: string;
  impact: string | null;
  outcome: string | null;
  evidence_links: string[];
  tags: string[];
  review_summary: string | null;
  created_at: string;
  updated_at: string;
};

export type LinkedProject = {
  id: string;
  name: string;
  status: "active" | "on_hold" | "done";
};

export type LinkedTask = {
  id: string;
  title: string;
  status: TaskStatus;
  due_date: string | null;
  project_id: string | null;
};

export type WinDetail = Win & {
  project: LinkedProject | null;
  task: LinkedTask | null;
};

export type Project = {
  id: string;
  name: string;
  status: "active" | "on_hold" | "done";
  description: string | null;
  start_date: string | null;
  target_end_date: string | null;
  project_notes: string | null;
  total_tasks: number;
  done_tasks: number;
  percent_done: number;
};

export type ProjectDetail = Project & {
  tasks_by_status: Record<TaskStatus, Task[]>;
};

export type ApiSuccess<T> = {
  success: true;
  data: T;
};

export type ApiFailure = {
  success: false;
  error: string;
};

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;
