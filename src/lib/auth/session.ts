import { SESSION_COOKIE_NAME, SESSION_DURATION_SECONDS, getRequiredSessionSecret } from "@/lib/auth/constants";

const encoder = new TextEncoder();

type SessionPayload = {
  exp: number;
  iat: number;
  v: 1;
};

type CookieShape = {
  httpOnly: true;
  maxAge: number;
  path: "/";
  sameSite: "lax";
  secure: boolean;
};

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function base64UrlToString(value: string): string {
  const normalized = value
    .replaceAll("-", "+")
    .replaceAll("_", "/")
    .padEnd(Math.ceil(value.length / 4) * 4, "=");

  return atob(normalized);
}

function stringToBase64Url(value: string): string {
  return bytesToBase64Url(encoder.encode(value));
}

function constantTimeEqual(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) {
    return false;
  }

  let difference = 0;

  for (let index = 0; index < left.length; index += 1) {
    difference |= left[index] ^ right[index];
  }

  return difference === 0;
}

let signingKeyPromise: Promise<CryptoKey> | null = null;

async function getSigningKey(): Promise<CryptoKey> {
  if (!signingKeyPromise) {
    signingKeyPromise = crypto.subtle.importKey(
      "raw",
      encoder.encode(getRequiredSessionSecret()),
      {
        name: "HMAC",
        hash: "SHA-256",
      },
      false,
      ["sign"],
    );
  }

  return signingKeyPromise;
}

async function signValue(value: string): Promise<string> {
  const signature = await crypto.subtle.sign(
    "HMAC",
    await getSigningKey(),
    encoder.encode(value),
  );

  return bytesToBase64Url(new Uint8Array(signature));
}

export function getSessionCookieOptions(): CookieShape {
  return {
    httpOnly: true,
    maxAge: SESSION_DURATION_SECONDS,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  };
}

export function getClearedSessionCookieOptions(): Omit<CookieShape, "maxAge"> & { maxAge: 0 } {
  return {
    ...getSessionCookieOptions(),
    maxAge: 0,
  };
}

export async function createSessionToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    exp: now + SESSION_DURATION_SECONDS,
    iat: now,
    v: 1,
  };
  const encodedPayload = stringToBase64Url(JSON.stringify(payload));
  const signature = await signValue(encodedPayload);

  return `${encodedPayload}.${signature}`;
}

export async function verifySessionToken(token: string): Promise<boolean> {
  const [encodedPayload, signature] = token.split(".");

  if (!encodedPayload || !signature) {
    return false;
  }

  const expectedSignature = await signValue(encodedPayload);

  if (
    !constantTimeEqual(
      encoder.encode(signature),
      encoder.encode(expectedSignature),
    )
  ) {
    return false;
  }

  let payload: SessionPayload;

  try {
    payload = JSON.parse(base64UrlToString(encodedPayload)) as SessionPayload;
  } catch {
    return false;
  }

  if (payload.v !== 1 || typeof payload.exp !== "number" || typeof payload.iat !== "number") {
    return false;
  }

  return payload.exp > Math.floor(Date.now() / 1000);
}

export { SESSION_COOKIE_NAME };
