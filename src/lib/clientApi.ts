import { type ApiResponse } from "@/components/today/types";

type ParseClientApiResponseOptions = {
  redirectOnUnauthorized?: boolean;
};

function getSignInRedirectPath(): string {
  if (typeof window === "undefined") {
    return "/signin";
  }

  const next = `${window.location.pathname}${window.location.search}`;
  return `/signin?next=${encodeURIComponent(next)}`;
}

export async function parseClientApiResponse<T>(
  response: Response,
  options: ParseClientApiResponseOptions = {},
): Promise<T> {
  const { redirectOnUnauthorized = true } = options;
  let payload: ApiResponse<T> | null = null;

  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    payload = null;
  }

  if (response.status === 401 && redirectOnUnauthorized && typeof window !== "undefined") {
    window.location.assign(getSignInRedirectPath());
    throw new Error("Unauthorized");
  }

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.success ? "Request failed." : payload?.error ?? "Request failed.");
  }

  return payload.data;
}
