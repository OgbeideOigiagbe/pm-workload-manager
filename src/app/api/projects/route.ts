import "server-only";

import {
  handleRouteError,
  parseJsonBody,
  successResponse,
} from "@/lib/apiUtils";
import { projectCreateSchema } from "@/lib/workloadSchemas";
import { createProject, listProjects } from "@/lib/workloadService";

export async function POST(request: Request) {
  try {
    const input = await parseJsonBody(request, projectCreateSchema);
    const project = await createProject(input);

    return successResponse(project, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function GET() {
  try {
    const projects = await listProjects();

    return successResponse(projects);
  } catch (error) {
    return handleRouteError(error);
  }
}
