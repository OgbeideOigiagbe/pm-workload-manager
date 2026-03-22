import "server-only";

import { handleRouteError, parseJsonBody, successResponse } from "@/lib/apiUtils";
import { changePasscodeSchema } from "@/lib/auth/schemas";
import { changeStoredPasscode } from "@/lib/auth/settings";

export async function POST(request: Request) {
  try {
    const input = await parseJsonBody(request, changePasscodeSchema);
    await changeStoredPasscode(input.current_code, input.new_code);

    return successResponse({ updated: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
