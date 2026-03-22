import { z } from "zod";

import { SIX_DIGIT_PASSCODE_PATTERN } from "@/lib/auth/constants";

const sixDigitPasscodeSchema = z
  .string()
  .regex(SIX_DIGIT_PASSCODE_PATTERN, "Passcode must be exactly 6 digits.");

export const unlockSchema = z
  .object({
    code: sixDigitPasscodeSchema,
  })
  .strict();

export const changePasscodeSchema = z
  .object({
    current_code: sixDigitPasscodeSchema,
    new_code: sixDigitPasscodeSchema,
    confirm_new_code: sixDigitPasscodeSchema,
  })
  .strict()
  .refine(
    (value) => value.new_code === value.confirm_new_code,
    "confirm_new_code: New passcode and confirmation must match.",
  );

export type UnlockInput = z.infer<typeof unlockSchema>;
export type ChangePasscodeInput = z.infer<typeof changePasscodeSchema>;
