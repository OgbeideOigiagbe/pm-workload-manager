export const PASSCODE_SETTING_KEY = "shared_access_passcode";
export const SESSION_COOKIE_NAME = "pmwm_session";
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;
export const FAILED_UNLOCK_DELAY_MS = 600;
export const SIX_DIGIT_PASSCODE_PATTERN = /^\d{6}$/;

export function isSixDigitPasscode(value: string): boolean {
  return SIX_DIGIT_PASSCODE_PATTERN.test(value);
}

export function sanitizeNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/today";
  }

  if (
    value === "/signin" ||
    value.startsWith("/signin?") ||
    value === "/unlock" ||
    value.startsWith("/unlock?")
  ) {
    return "/today";
  }

  return value;
}

export function getRequiredSessionSecret(): string {
  const value = process.env.APP_SESSION_SECRET?.trim();

  if (!value) {
    throw new Error(
      "Missing required environment variable: APP_SESSION_SECRET. Add it to .env.local before using the auth gate.",
    );
  }

  return value;
}

export function getBootstrapCode(): string {
  const value = process.env.APP_BOOTSTRAP_CODE?.trim();

  if (!value) {
    throw new Error(
      "Missing required environment variable: APP_BOOTSTRAP_CODE. Add your initial 6-digit passcode to .env.local before using the auth gate.",
    );
  }

  if (!isSixDigitPasscode(value)) {
    throw new Error("APP_BOOTSTRAP_CODE must be exactly 6 digits.");
  }

  return value;
}
