import "server-only";

import { parseJsonBody, handleRouteError, successResponse } from "@/lib/apiUtils";
import { SESSION_COOKIE_NAME, createSessionToken, getSessionCookieOptions } from "@/lib/auth/session";
import { unlockSchema } from "@/lib/auth/schemas";
import { delayFailedUnlock } from "@/lib/auth/passcode";
import { verifyOrBootstrapPasscode } from "@/lib/auth/settings";
import { UnauthorizedError } from "@/lib/errors";

export async function POST(request: Request) {
  try {
    const input = await parseJsonBody(request, unlockSchema);
    const isValid = await verifyOrBootstrapPasscode(input.code);

    if (!isValid) {
      await delayFailedUnlock();
      throw new UnauthorizedError("Invalid passcode.");
    }

    const response = successResponse({ signed_in: true });
    response.cookies.set(
      SESSION_COOKIE_NAME,
      await createSessionToken(),
      getSessionCookieOptions(),
    );

    return response;
  } catch (error) {
    return handleRouteError(error);
  }
}
