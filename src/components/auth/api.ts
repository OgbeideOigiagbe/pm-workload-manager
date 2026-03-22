import { parseClientApiResponse } from "@/lib/clientApi";

export async function signInWithCode(code: string): Promise<{ signed_in: true }> {
  const response = await fetch("/auth/signin", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ code }),
  });

  return parseClientApiResponse<{ signed_in: true }>(response, {
    redirectOnUnauthorized: false,
  });
}

export async function signOut(): Promise<{ signed_out: true }> {
  const response = await fetch("/auth/signout", {
    method: "POST",
  });

  return parseClientApiResponse<{ signed_out: true }>(response, {
    redirectOnUnauthorized: false,
  });
}

export async function changePasscode(input: {
  current_code: string;
  new_code: string;
  confirm_new_code: string;
}): Promise<{ updated: true }> {
  const response = await fetch("/auth/passcode", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  return parseClientApiResponse<{ updated: true }>(response, {
    redirectOnUnauthorized: false,
  });
}
