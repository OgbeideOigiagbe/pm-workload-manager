import "server-only";

import {
  handleRouteError,
  parseJsonBody,
  parseWithSchema,
  successResponse,
} from "@/lib/apiUtils";
import { idParamSchema, projectUpdateSchema } from "@/lib/workloadSchemas";
import {
  deleteProject,
  getProjectById,
  updateProject,
} from "@/lib/workloadService";

type ProjectRouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: ProjectRouteContext) {
  try {
    const params = parseWithSchema(idParamSchema, await context.params);
    const project = await getProjectById(params.id);

    return successResponse(project);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request, context: ProjectRouteContext) {
  try {
    const params = parseWithSchema(idParamSchema, await context.params);
    const input = await parseJsonBody(request, projectUpdateSchema);
    const project = await updateProject(params.id, input);

    return successResponse(project);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_request: Request, context: ProjectRouteContext) {
  try {
    const params = parseWithSchema(idParamSchema, await context.params);
    const project = await deleteProject(params.id);

    return successResponse(project);
  } catch (error) {
    return handleRouteError(error);
  }
}
