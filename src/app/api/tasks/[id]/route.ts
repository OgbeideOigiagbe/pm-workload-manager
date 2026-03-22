import "server-only";

import {
  handleRouteError,
  parseJsonBody,
  parseWithSchema,
  successResponse,
} from "@/lib/apiUtils";
import { idParamSchema, taskUpdateSchema } from "@/lib/workloadSchemas";
import { deleteTask, getTaskById, updateTask } from "@/lib/workloadService";

type TaskRouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: TaskRouteContext) {
  try {
    const params = parseWithSchema(idParamSchema, await context.params);
    const task = await getTaskById(params.id);

    return successResponse(task);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request, context: TaskRouteContext) {
  try {
    const params = parseWithSchema(idParamSchema, await context.params);
    const input = await parseJsonBody(request, taskUpdateSchema);
    const task = await updateTask(params.id, input);

    return successResponse(task);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_request: Request, context: TaskRouteContext) {
  try {
    const params = parseWithSchema(idParamSchema, await context.params);
    const task = await deleteTask(params.id);

    return successResponse(task);
  } catch (error) {
    return handleRouteError(error);
  }
}
