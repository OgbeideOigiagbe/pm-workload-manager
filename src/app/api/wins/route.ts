import "server-only";

import { type NextRequest } from "next/server";

import {
  handleRouteError,
  parseJsonBody,
  parseWithSchema,
  successResponse,
} from "@/lib/apiUtils";
import { getCurrentDateISO } from "@/lib/dateRanges";
import { winCreateSchema, winsListQuerySchema } from "@/lib/workloadSchemas";
import { createWin, listWins } from "@/lib/workloadService";

export async function POST(request: Request) {
  try {
    const input = await parseJsonBody(request, winCreateSchema);
    const win = await createWin(input);

    return successResponse(win, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function GET(request: NextRequest) {
  try {
    const query = parseWithSchema(
      winsListQuerySchema,
      Object.fromEntries(request.nextUrl.searchParams.entries()),
    );
    const wins = await listWins({
      ...query,
      date: query.range ? query.date ?? getCurrentDateISO() : query.date,
    });

    return successResponse(wins);
  } catch (error) {
    return handleRouteError(error);
  }
}
