export type DateRange = {
  startISO: string;
  endISO: string;
};

export type DateRangePreset = "today" | "week" | "month";

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Treat all incoming YYYY-MM-DD values as UTC calendar dates, not local times.
 * This keeps date-only filters stable across environments and avoids timezone
 * drift when callers run on machines with different local offsets.
 */
function parseDateOnlyAsUTC(referenceDate: string): Date {
  if (!DATE_ONLY_PATTERN.test(referenceDate)) {
    throw new Error(
      `Invalid reference date "${referenceDate}". Expected format YYYY-MM-DD.`,
    );
  }

  const [year, month, day] = referenceDate.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (formatDateOnlyUTC(parsed) !== referenceDate) {
    throw new Error(`Invalid calendar date "${referenceDate}".`);
  }

  return parsed;
}

function formatDateOnlyUTC(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export function getCurrentDateISO(): string {
  return formatDateOnlyUTC(new Date());
}

function addUTCDays(value: Date, days: number): Date {
  const next = new Date(value.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

export function getTodayRange(referenceDate: string): DateRange {
  const parsed = parseDateOnlyAsUTC(referenceDate);
  const iso = formatDateOnlyUTC(parsed);

  return {
    startISO: iso,
    endISO: iso,
  };
}

export function getWeekRange(referenceDate: string): DateRange {
  const parsed = parseDateOnlyAsUTC(referenceDate);
  const dayOfWeek = parsed.getUTCDay();
  const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const start = addUTCDays(parsed, -daysFromMonday);
  const end = addUTCDays(start, 6);

  return {
    startISO: formatDateOnlyUTC(start),
    endISO: formatDateOnlyUTC(end),
  };
}

export function getMonthRange(referenceDate: string): DateRange {
  const parsed = parseDateOnlyAsUTC(referenceDate);
  const year = parsed.getUTCFullYear();
  const monthIndex = parsed.getUTCMonth();
  const start = new Date(Date.UTC(year, monthIndex, 1));
  const end = new Date(Date.UTC(year, monthIndex + 1, 0));

  return {
    startISO: formatDateOnlyUTC(start),
    endISO: formatDateOnlyUTC(end),
  };
}

export function getDateRange(
  preset: DateRangePreset,
  referenceDate: string,
): DateRange {
  switch (preset) {
    case "today":
      return getTodayRange(referenceDate);
    case "week":
      return getWeekRange(referenceDate);
    case "month":
      return getMonthRange(referenceDate);
    default: {
      const exhaustiveCheck: never = preset;
      throw new Error(`Unsupported date range preset: ${exhaustiveCheck}`);
    }
  }
}
