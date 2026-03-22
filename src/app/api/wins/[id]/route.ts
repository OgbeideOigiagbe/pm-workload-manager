import "server-only";

import {
  handleRouteError,
  parseJsonBody,
  parseWithSchema,
  successResponse,
} from "@/lib/apiUtils";
import { idParamSchema, winUpdateSchema } from "@/lib/workloadSchemas";
import { deleteWin, getWinById, updateWin } from "@/lib/workloadService";

type WinRouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: WinRouteContext) {
  try {
    const params = parseWithSchema(idParamSchema, await context.params);
    const win = await getWinById(params.id);

    return successResponse(win);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request, context: WinRouteContext) {
  try {
    const params = parseWithSchema(idParamSchema, await context.params);
    const input = await parseJsonBody(request, winUpdateSchema);
    const win = await updateWin(params.id, input);

    return successResponse(win);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_request: Request, context: WinRouteContext) {
  try {
    const params = parseWithSchema(idParamSchema, await context.params);
    const win = await deleteWin(params.id);

    return successResponse(win);
  } catch (error) {
    return handleRouteError(error);
  }
}
