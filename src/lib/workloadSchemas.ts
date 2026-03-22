import { z } from "zod";

export const TASK_STATUSES = ["not_started", "in_progress", "done"] as const;
export const TASK_PRIORITIES = ["p0", "p1", "p2", "p3"] as const;
export const PROJECT_STATUSES = ["active", "on_hold", "done"] as const;
export const RANGE_PRESETS = ["today", "week", "month"] as const;

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateOnly(value: string): boolean {
  if (!DATE_ONLY_PATTERN.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return parsed.toISOString().slice(0, 10) === value;
}

function hasAtLeastOneKey(value: Record<string, unknown>): boolean {
  return Object.keys(value).length > 0;
}

const requiredText = (field: string) =>
  z.string().trim().min(1, `${field} is required.`);

const nullableText = z.union([z.string(), z.null()]).transform((value) => {
  if (value === null) {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
});

const stringListSchema = z
  .array(z.string().trim().min(1, "List entries cannot be empty."))
  .default([]);

export const uuidSchema = z.string().uuid("Must be a valid UUID.");
export const dateOnlySchema = z
  .string()
  .regex(DATE_ONLY_PATTERN, "Expected format YYYY-MM-DD.")
  .refine(isValidDateOnly, "Expected a valid calendar date in YYYY-MM-DD format.");

export const taskStatusSchema = z.enum(TASK_STATUSES);
export const taskPrioritySchema = z.enum(TASK_PRIORITIES);
export const projectStatusSchema = z.enum(PROJECT_STATUSES);
export const rangePresetSchema = z.enum(RANGE_PRESETS);

export const idParamSchema = z.object({
  id: uuidSchema,
});

export const rangeQuerySchema = z
  .object({
    range: rangePresetSchema,
    date: dateOnlySchema.optional(),
  })
  .strict();

export const taskListQuerySchema = z
  .object({
    range: rangePresetSchema.optional(),
    date: dateOnlySchema.optional(),
  })
  .strict();

export const taskCreateSchema = z
  .object({
    title: requiredText("title"),
    due_date: dateOnlySchema.optional(),
    status: taskStatusSchema.optional(),
    priority: taskPrioritySchema.optional(),
    project_id: uuidSchema.optional(),
    notes: nullableText.optional(),
  })
  .strict();

export const taskUpdateSchema = z
  .object({
    title: requiredText("title").optional(),
    due_date: z.union([dateOnlySchema, z.null()]).optional(),
    status: taskStatusSchema.optional(),
    priority: z.union([taskPrioritySchema, z.null()]).optional(),
    project_id: z.union([uuidSchema, z.null()]).optional(),
    notes: nullableText.optional(),
  })
  .strict()
  .refine(hasAtLeastOneKey, "Provide at least one task field to update.");

export const projectCreateSchema = z
  .object({
    name: requiredText("name"),
    description: nullableText.optional(),
    target_end_date: dateOnlySchema.optional(),
  })
  .strict();

export const projectUpdateSchema = z
  .object({
    name: requiredText("name").optional(),
    description: nullableText.optional(),
    status: projectStatusSchema.optional(),
    start_date: z.union([dateOnlySchema, z.null()]).optional(),
    target_end_date: z.union([dateOnlySchema, z.null()]).optional(),
    project_notes: nullableText.optional(),
  })
  .strict()
  .refine(hasAtLeastOneKey, "Provide at least one project field to update.");

export const winCreateSchema = z
  .object({
    title: requiredText("title"),
    description: nullableText.optional(),
    date: dateOnlySchema.optional(),
    project_id: uuidSchema.optional(),
    task_id: uuidSchema.optional(),
    category: requiredText("category").default("general"),
    impact: nullableText.optional(),
    outcome: nullableText.optional(),
    evidence_links: stringListSchema.optional(),
    tags: stringListSchema.optional(),
    review_summary: nullableText.optional(),
  })
  .strict();

export const winUpdateSchema = z
  .object({
    title: requiredText("title").optional(),
    description: nullableText.optional(),
    date: z.union([dateOnlySchema, z.null()]).optional(),
    project_id: z.union([uuidSchema, z.null()]).optional(),
    task_id: z.union([uuidSchema, z.null()]).optional(),
    category: requiredText("category").optional(),
    impact: nullableText.optional(),
    outcome: nullableText.optional(),
    evidence_links: stringListSchema.optional(),
    tags: stringListSchema.optional(),
    review_summary: nullableText.optional(),
  })
  .strict()
  .refine(hasAtLeastOneKey, "Provide at least one win field to update.");

export const winsListQuerySchema = z
  .object({
    range: rangePresetSchema.optional(),
    date: dateOnlySchema.optional(),
    date_from: dateOnlySchema.optional(),
    date_to: dateOnlySchema.optional(),
    project_id: uuidSchema.optional(),
    category: z.string().trim().min(1).optional(),
    search: z.string().trim().min(1).optional(),
  })
  .strict()
  .refine(
    (value) =>
      !value.date_from || !value.date_to || value.date_from <= value.date_to,
    "date_from must be before or equal to date_to.",
  );

export type TaskStatus = z.infer<typeof taskStatusSchema>;
export type TaskPriority = z.infer<typeof taskPrioritySchema>;
export type ProjectStatus = z.infer<typeof projectStatusSchema>;
export type RangePreset = z.infer<typeof rangePresetSchema>;

export type TaskCreateInput = z.infer<typeof taskCreateSchema>;
export type TaskUpdateInput = z.infer<typeof taskUpdateSchema>;
export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;
export type WinCreateInput = z.infer<typeof winCreateSchema>;
export type WinUpdateInput = z.infer<typeof winUpdateSchema>;
export type RangeQuery = z.infer<typeof rangeQuerySchema>;
export type TaskListQuery = z.infer<typeof taskListQuerySchema>;
export type WinsListQuery = z.infer<typeof winsListQuerySchema>;
