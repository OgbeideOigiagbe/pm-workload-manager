import "server-only";

import { type NextRequest } from "next/server";

import {
  handleRouteError,
  parseJsonBody,
  parseWithSchema,
  successResponse,
} from "@/lib/apiUtils";
import { getCurrentDateISO } from "@/lib/dateRanges";
import {
  taskListQuerySchema,
  taskCreateSchema,
} from "@/lib/workloadSchemas";
import {
  createTask,
  listAllTasks,
  listTasksByRange,
} from "@/lib/workloadService";

export async function POST(request: Request) {
  try {
    const input = await parseJsonBody(request, taskCreateSchema);
    const task = await createTask(input);

    return successResponse(task, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function GET(request: NextRequest) {
  try {
    const rawQuery = Object.fromEntries(request.nextUrl.searchParams.entries());
    const baseQuery = parseWithSchema(taskListQuerySchema, rawQuery);
    const tasks = baseQuery.range
      ? await listTasksByRange(baseQuery.range, baseQuery.date ?? getCurrentDateISO())
      : await listAllTasks();

    return successResponse(tasks);
  } catch (error) {
    return handleRouteError(error);
  }
}
