import "server-only";

import { handleRouteError, successResponse } from "@/lib/apiUtils";
import {
  SESSION_COOKIE_NAME,
  getClearedSessionCookieOptions,
} from "@/lib/auth/session";

export async function POST() {
  try {
    const response = successResponse({ signed_out: true });
    response.cookies.set(SESSION_COOKIE_NAME, "", getClearedSessionCookieOptions());
    return response;
  } catch (error) {
    return handleRouteError(error);
  }
}
