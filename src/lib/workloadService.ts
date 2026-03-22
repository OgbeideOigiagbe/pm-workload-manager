import { getDateRange } from "@/lib/dateRanges";
import { BadRequestError, NotFoundError } from "@/lib/errors";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import {
  type ProjectCreateInput,
  type ProjectStatus,
  type ProjectUpdateInput,
  type RangePreset,
  type TaskCreateInput,
  type TaskPriority,
  type TaskStatus,
  type TaskUpdateInput,
  type WinCreateInput,
  type WinUpdateInput,
  type WinsListQuery,
} from "@/lib/workloadSchemas";

type DatabaseErrorLike = {
  code?: string;
  message: string;
};

export type ProjectRecord = {
  id: string;
  user_id: string | null;
  name: string;
  description: string | null;
  status: ProjectStatus;
  start_date: string | null;
  target_end_date: string | null;
  project_notes: string | null;
  created_at: string;
  updated_at: string;
};

export type TaskRecord = {
  id: string;
  user_id: string | null;
  project_id: string | null;
  title: string;
  notes: string | null;
  status: TaskStatus;
  priority: TaskPriority | null;
  due_date: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type WinRecord = {
  id: string;
  user_id: string | null;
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

export type WinLinkedProject = {
  id: string;
  name: string;
  status: ProjectStatus;
};

export type WinLinkedTask = {
  id: string;
  title: string;
  status: TaskStatus;
  due_date: string | null;
  project_id: string | null;
};

export type WinDetailRecord = WinRecord & {
  project: WinLinkedProject | null;
  task: WinLinkedTask | null;
};

export type ProjectWithProgress = ProjectRecord & {
  total_tasks: number;
  done_tasks: number;
  percent_done: number;
};

export type ProjectDetailRecord = ProjectWithProgress & {
  tasks_by_status: Record<TaskStatus, TaskRecord[]>;
};

export type TaskDetailRecord = TaskRecord & {
  project: WinLinkedProject | null;
};

type RawTaskRecord = Omit<TaskRecord, "status"> & {
  status: string;
};

function throwIfDatabaseError(context: string, error: DatabaseErrorLike | null): void {
  if (!error) {
    return;
  }

  switch (error.code) {
    case "22P02":
    case "23502":
    case "23503":
    case "23514":
      throw new BadRequestError(`${context}: ${error.message}`);
    default:
      throw new Error(`${context}: ${error.message}`);
  }
}

function sortTasksForRange(tasks: TaskRecord[], referenceDate: string): TaskRecord[] {
  return [...tasks].sort((left, right) => {
    const leftDueDate = left.due_date;
    const rightDueDate = right.due_date;

    const leftIsOverdue = leftDueDate !== null && leftDueDate < referenceDate;
    const rightIsOverdue = rightDueDate !== null && rightDueDate < referenceDate;

    if (leftIsOverdue !== rightIsOverdue) {
      return leftIsOverdue ? -1 : 1;
    }

    if (leftDueDate === rightDueDate) {
      return left.created_at.localeCompare(right.created_at);
    }

    if (leftDueDate === null) {
      return 1;
    }

    if (rightDueDate === null) {
      return -1;
    }

    return leftDueDate.localeCompare(rightDueDate);
  });
}

function normalizeTaskStatus(status: string): TaskStatus {
  switch (status) {
    case "done":
      return "done";
    case "in_progress":
      return "in_progress";
    case "backlog":
    case "blocked":
    case "not_started":
    default:
      return "not_started";
  }
}

function normalizeTaskRecord(task: RawTaskRecord): TaskRecord {
  return {
    ...task,
    status: normalizeTaskStatus(task.status),
  };
}

function normalizeTaskRecords(tasks: RawTaskRecord[]): TaskRecord[] {
  return tasks.map(normalizeTaskRecord);
}

function buildEmptyTaskGroups(): Record<TaskStatus, TaskRecord[]> {
  return {
    not_started: [],
    in_progress: [],
    done: [],
  };
}

export async function createTask(input: TaskCreateInput): Promise<TaskRecord> {
  const { data, error } = await getSupabaseAdmin()
    .from("tasks")
    .insert({
      title: input.title,
      due_date: input.due_date,
      status: input.status ?? "not_started",
      priority: input.priority,
      project_id: input.project_id,
      notes: input.notes,
    })
    .select("*")
    .single();

  throwIfDatabaseError("Failed to create task", error);

  return normalizeTaskRecord(data as RawTaskRecord);
}

export async function listTasksByRange(
  range: RangePreset,
  referenceDate: string,
): Promise<TaskRecord[]> {
  const { startISO, endISO } = getDateRange(range, referenceDate);
  if (range === "week") {
    const weekStartTimestamp = `${startISO}T00:00:00.000Z`;
    const weekEndTimestamp = `${endISO}T23:59:59.999Z`;

    const [openTasksResult, completedTasksResult] = await Promise.all([
      getSupabaseAdmin()
        .from("tasks")
        .select("*")
        .neq("status", "done")
        .lte("due_date", endISO)
        .order("due_date", { ascending: true })
        .order("created_at", { ascending: true }),
      getSupabaseAdmin()
        .from("tasks")
        .select("*")
        .eq("status", "done")
        .gte("completed_at", weekStartTimestamp)
        .lte("completed_at", weekEndTimestamp)
        .order("completed_at", { ascending: false }),
    ]);

    throwIfDatabaseError("Failed to fetch open week tasks", openTasksResult.error);
    throwIfDatabaseError(
      "Failed to fetch completed week tasks",
      completedTasksResult.error,
    );

    const mergedTasks = new Map<string, TaskRecord>();

    for (const task of normalizeTaskRecords((openTasksResult.data ?? []) as RawTaskRecord[])) {
      mergedTasks.set(task.id, task);
    }

    for (const task of normalizeTaskRecords((completedTasksResult.data ?? []) as RawTaskRecord[])) {
      mergedTasks.set(task.id, task);
    }

    return sortTasksForRange([...mergedTasks.values()], referenceDate);
  }

  let query = getSupabaseAdmin()
    .from("tasks")
    .select("*")
    .order("due_date", { ascending: true })
    .order("created_at", { ascending: true });

  if (range === "today") {
    query = query.lte("due_date", endISO);
  } else {
    query = query.gte("due_date", startISO).lte("due_date", endISO);
  }

  const { data, error } = await query;

  throwIfDatabaseError("Failed to fetch tasks", error);

  return sortTasksForRange(
    normalizeTaskRecords((data ?? []) as RawTaskRecord[]),
    referenceDate,
  );
}

export async function listAllTasks(): Promise<TaskRecord[]> {
  const { data, error } = await getSupabaseAdmin()
    .from("tasks")
    .select("*")
    .order("due_date", { ascending: true })
    .order("created_at", { ascending: true });

  throwIfDatabaseError("Failed to fetch tasks", error);

  return normalizeTaskRecords((data ?? []) as RawTaskRecord[]);
}

export async function getTaskById(id: string): Promise<TaskDetailRecord> {
  const { data, error } = await getSupabaseAdmin()
    .from("tasks")
    .select("*, project:projects(id,name,status)")
    .eq("id", id)
    .maybeSingle();

  throwIfDatabaseError("Failed to fetch task", error);

  if (!data) {
    throw new NotFoundError("Task not found.");
  }

  const task = data as Omit<TaskDetailRecord, "status"> & {
    status: string;
  };

  return {
    ...task,
    status: normalizeTaskStatus(task.status),
  };
}

export async function updateTask(
  id: string,
  input: TaskUpdateInput,
): Promise<TaskRecord> {
  const updatePayload: Record<string, string | null> = {};

  if (input.title !== undefined) {
    updatePayload.title = input.title;
  }

  if (input.due_date !== undefined) {
    updatePayload.due_date = input.due_date;
  }

  if (input.status !== undefined) {
    updatePayload.status = input.status;
    updatePayload.completed_at =
      input.status === "done" ? new Date().toISOString() : null;
  }

  if (input.priority !== undefined) {
    updatePayload.priority = input.priority;
  }

  if (input.project_id !== undefined) {
    updatePayload.project_id = input.project_id;
  }

  if (input.notes !== undefined) {
    updatePayload.notes = input.notes;
  }

  const { data, error } = await getSupabaseAdmin()
    .from("tasks")
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  throwIfDatabaseError("Failed to update task", error);

  if (!data) {
    throw new NotFoundError("Task not found.");
  }

  return normalizeTaskRecord(data as RawTaskRecord);
}

export async function deleteTask(id: string): Promise<TaskRecord> {
  const { data, error } = await getSupabaseAdmin()
    .from("tasks")
    .delete()
    .eq("id", id)
    .select("*")
    .maybeSingle();

  throwIfDatabaseError("Failed to delete task", error);

  if (!data) {
    throw new NotFoundError("Task not found.");
  }

  return normalizeTaskRecord(data as RawTaskRecord);
}

export async function createProject(
  input: ProjectCreateInput,
): Promise<ProjectRecord> {
  const { data, error } = await getSupabaseAdmin()
    .from("projects")
    .insert({
      name: input.name,
      description: input.description,
      target_end_date: input.target_end_date,
    })
    .select("*")
    .single();

  throwIfDatabaseError("Failed to create project", error);

  return data as ProjectRecord;
}

export async function listProjects(): Promise<ProjectWithProgress[]> {
  const { data: projectData, error: projectError } = await getSupabaseAdmin()
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  throwIfDatabaseError("Failed to fetch projects", projectError);

  const projects = (projectData ?? []) as ProjectRecord[];
  const projectIds = projects.map((project) => project.id);
  const taskCounts = new Map<string, { total: number; done: number }>();

  if (projectIds.length > 0) {
    const { data: taskData, error: taskError } = await getSupabaseAdmin()
      .from("tasks")
      .select("project_id,status")
      .in("project_id", projectIds);

    throwIfDatabaseError("Failed to fetch project task counts", taskError);

    for (const task of normalizeTaskRecords((taskData ?? []) as RawTaskRecord[])) {
      if (!task.project_id) {
        continue;
      }

      const counts = taskCounts.get(task.project_id) ?? { total: 0, done: 0 };
      counts.total += 1;

      if (task.status === "done") {
        counts.done += 1;
      }

      taskCounts.set(task.project_id, counts);
    }
  }

  return projects.map((project) => {
    const counts = taskCounts.get(project.id) ?? { total: 0, done: 0 };
    const percentDone =
      counts.total === 0 ? 0 : Math.round((counts.done / counts.total) * 100);

    return {
      ...project,
      total_tasks: counts.total,
      done_tasks: counts.done,
      percent_done: percentDone,
    };
  });
}

export async function getProjectById(id: string): Promise<ProjectDetailRecord> {
  const { data: projectData, error: projectError } = await getSupabaseAdmin()
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  throwIfDatabaseError("Failed to fetch project", projectError);

  if (!projectData) {
    throw new NotFoundError("Project not found.");
  }

  const { data: taskData, error: taskError } = await getSupabaseAdmin()
    .from("tasks")
    .select("*")
    .eq("project_id", id)
    .order("due_date", { ascending: true })
    .order("created_at", { ascending: true });

  throwIfDatabaseError("Failed to fetch project tasks", taskError);

  const groupedTasks = buildEmptyTaskGroups();
  let totalTasks = 0;
  let doneTasks = 0;

  for (const task of normalizeTaskRecords((taskData ?? []) as RawTaskRecord[])) {
    groupedTasks[task.status].push(task);
    totalTasks += 1;

    if (task.status === "done") {
      doneTasks += 1;
    }
  }

  const percentDone = totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100);

  return {
    ...(projectData as ProjectRecord),
    total_tasks: totalTasks,
    done_tasks: doneTasks,
    percent_done: percentDone,
    tasks_by_status: groupedTasks,
  };
}

export async function updateProject(
  id: string,
  input: ProjectUpdateInput,
): Promise<ProjectRecord> {
  const { data, error } = await getSupabaseAdmin()
    .from("projects")
    .update(input)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  throwIfDatabaseError("Failed to update project", error);

  if (!data) {
    throw new NotFoundError("Project not found.");
  }

  return data as ProjectRecord;
}

export async function deleteProject(id: string): Promise<ProjectRecord> {
  const { data, error } = await getSupabaseAdmin()
    .from("projects")
    .delete()
    .eq("id", id)
    .select("*")
    .maybeSingle();

  throwIfDatabaseError("Failed to delete project", error);

  if (!data) {
    throw new NotFoundError("Project not found.");
  }

  return data as ProjectRecord;
}

export async function createWin(input: WinCreateInput): Promise<WinRecord> {
  const { data, error } = await getSupabaseAdmin()
    .from("wins")
    .insert({
      title: input.title,
      description: input.description,
      date: input.date,
      project_id: input.project_id,
      task_id: input.task_id,
      category: input.category,
      impact: input.impact,
      outcome: input.outcome,
      evidence_links: input.evidence_links ?? [],
      tags: input.tags ?? [],
      review_summary: input.review_summary,
    })
    .select("*")
    .single();

  throwIfDatabaseError("Failed to create win", error);

  return data as WinRecord;
}

export async function listWinsByRange(
  range: RangePreset,
  referenceDate: string,
): Promise<WinRecord[]> {
  return listWins({
    range,
    date: referenceDate,
  });
}

export async function listWins(query: WinsListQuery): Promise<WinRecord[]> {
  let dateFrom = query.date_from;
  let dateTo = query.date_to;

  if (query.range) {
    const { startISO, endISO } = getDateRange(
      query.range,
      query.date ?? new Date().toISOString().slice(0, 10),
    );
    dateFrom = dateFrom ?? startISO;
    dateTo = dateTo ?? endISO;
  }

  let request = getSupabaseAdmin()
    .from("wins")
    .select("*")
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });

  if (dateFrom) {
    request = request.gte("date", dateFrom);
  }

  if (dateTo) {
    request = request.lte("date", dateTo);
  }

  if (query.project_id) {
    request = request.eq("project_id", query.project_id);
  }

  if (query.category) {
    request = request.eq("category", query.category);
  }

  if (query.search) {
    const normalizedSearch = query.search.replaceAll(",", " ").trim();
    request = request.or(
      `title.ilike.%${normalizedSearch}%,description.ilike.%${normalizedSearch}%`,
    );
  }

  const { data, error } = await request;

  throwIfDatabaseError("Failed to fetch wins", error);

  return (data ?? []) as WinRecord[];
}

export async function getWinById(id: string): Promise<WinDetailRecord> {
  const { data, error } = await getSupabaseAdmin()
    .from("wins")
    .select(
      "*, project:projects(id,name,status), task:tasks(id,title,status,due_date,project_id)",
    )
    .eq("id", id)
    .maybeSingle();

  throwIfDatabaseError("Failed to fetch win", error);

  if (!data) {
    throw new NotFoundError("Win not found.");
  }

  const win = data as WinDetailRecord & {
    task: (WinLinkedTask & { status: string }) | null;
  };

  return {
    ...win,
    task: win.task
      ? {
          ...win.task,
          status: normalizeTaskStatus(win.task.status),
        }
      : null,
  };
}

export async function updateWin(id: string, input: WinUpdateInput): Promise<WinRecord> {
  const { data, error } = await getSupabaseAdmin()
    .from("wins")
    .update({
      ...input,
      evidence_links: input.evidence_links,
      tags: input.tags,
    })
    .eq("id", id)
    .select("*")
    .maybeSingle();

  throwIfDatabaseError("Failed to update win", error);

  if (!data) {
    throw new NotFoundError("Win not found.");
  }

  return data as WinRecord;
}

export async function deleteWin(id: string): Promise<WinRecord> {
  const { data, error } = await getSupabaseAdmin()
    .from("wins")
    .delete()
    .eq("id", id)
    .select("*")
    .maybeSingle();

  throwIfDatabaseError("Failed to delete win", error);

  if (!data) {
    throw new NotFoundError("Win not found.");
  }

  return data as WinRecord;
}
