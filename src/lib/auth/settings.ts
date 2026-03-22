import "server-only";

import { PASSCODE_SETTING_KEY, getBootstrapCode } from "@/lib/auth/constants";
import {
  constantTimeMatch,
  hashPasscode,
  verifyPasscode,
} from "@/lib/auth/passcode";
import { BadRequestError, UnauthorizedError } from "@/lib/errors";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

type AppSettingRecord = {
  key: string;
  passcode_hash: string;
  updated_at: string;
};

async function getPasscodeSetting(): Promise<AppSettingRecord | null> {
  const { data, error } = await getSupabaseAdmin()
    .from("app_settings")
    .select("*")
    .eq("key", PASSCODE_SETTING_KEY)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load app settings: ${error.message}`);
  }

  return (data as AppSettingRecord | null) ?? null;
}

async function savePasscodeHash(passcodeHash: string): Promise<AppSettingRecord> {
  const { data, error } = await getSupabaseAdmin()
    .from("app_settings")
    .upsert(
      {
        key: PASSCODE_SETTING_KEY,
        passcode_hash: passcodeHash,
      },
      {
        onConflict: "key",
      },
    )
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to save app settings: ${error.message}`);
  }

  return data as AppSettingRecord;
}

async function ensureBootstrappedPasscode(
  submittedCode: string,
): Promise<AppSettingRecord | null> {
  const existingSetting = await getPasscodeSetting();

  if (existingSetting) {
    return existingSetting;
  }

  const bootstrapCode = getBootstrapCode();
  const bootstrapMatches = await constantTimeMatch(submittedCode, bootstrapCode);

  if (!bootstrapMatches) {
    return null;
  }

  const passcodeHash = await hashPasscode(submittedCode);

  return savePasscodeHash(passcodeHash);
}

export async function verifyOrBootstrapPasscode(submittedCode: string): Promise<boolean> {
  const setting = await ensureBootstrappedPasscode(submittedCode);

  if (!setting) {
    return false;
  }

  return verifyPasscode(submittedCode, setting.passcode_hash);
}

export async function changeStoredPasscode(
  currentCode: string,
  newCode: string,
): Promise<void> {
  const setting = await ensureBootstrappedPasscode(currentCode);

  if (!setting) {
    throw new UnauthorizedError("Current passcode is incorrect.");
  }

  const currentMatches = await verifyPasscode(currentCode, setting.passcode_hash);

  if (!currentMatches) {
    throw new UnauthorizedError("Current passcode is incorrect.");
  }

  const currentAndNewMatch = await constantTimeMatch(currentCode, newCode);

  if (currentAndNewMatch) {
    throw new BadRequestError("New passcode must be different from the current passcode.");
  }

  await savePasscodeHash(await hashPasscode(newCode));
}
