import {
  FAILED_UNLOCK_DELAY_MS,
  getRequiredSessionSecret,
  isSixDigitPasscode,
} from "@/lib/auth/constants";

const PBKDF2_ITERATIONS = 210_000;
const PBKDF2_HASH = "SHA-256";
const PASSCODE_HASH_PREFIX = "pbkdf2_sha256";
const encoder = new TextEncoder();

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function base64UrlToBytes(value: string): Uint8Array {
  const normalized = value
    .replaceAll("-", "+")
    .replaceAll("_", "/")
    .padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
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

async function derivePasscodeHash(passcode: string, salt: string): Promise<string> {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(`${passcode}:${getRequiredSessionSecret()}`),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: PBKDF2_HASH,
      iterations: PBKDF2_ITERATIONS,
      salt: encoder.encode(salt),
    },
    baseKey,
    256,
  );

  return bytesToBase64Url(new Uint8Array(bits));
}

function generateSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}

export function assertSixDigitPasscode(value: string, fieldName = "Passcode"): void {
  if (!isSixDigitPasscode(value)) {
    throw new Error(`${fieldName} must be exactly 6 digits.`);
  }
}

export async function hashPasscode(passcode: string): Promise<string> {
  assertSixDigitPasscode(passcode);

  const salt = generateSalt();
  const hash = await derivePasscodeHash(passcode, salt);

  return `${PASSCODE_HASH_PREFIX}$${PBKDF2_ITERATIONS}$${salt}$${hash}`;
}

export async function verifyPasscode(
  passcode: string,
  storedHash: string,
): Promise<boolean> {
  if (!isSixDigitPasscode(passcode)) {
    return false;
  }

  const [prefix, iterationsText, salt, expectedHash] = storedHash.split("$");

  if (
    prefix !== PASSCODE_HASH_PREFIX ||
    Number(iterationsText) !== PBKDF2_ITERATIONS ||
    !salt ||
    !expectedHash
  ) {
    return false;
  }

  const actualHash = await derivePasscodeHash(passcode, salt);

  return constantTimeEqual(
    base64UrlToBytes(actualHash),
    base64UrlToBytes(expectedHash),
  );
}

export async function constantTimeMatch(left: string, right: string): Promise<boolean> {
  return constantTimeEqual(encoder.encode(left), encoder.encode(right));
}

export async function delayFailedUnlock(): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, FAILED_UNLOCK_DELAY_MS);
  });
}
