type WeekSummaryCardsProps = {
  overdueCount: number;
  dueThisWeekCount: number;
  completedThisWeekCount: number;
  winsThisWeekCount: number;
};

const SUMMARY_ITEMS = [
  {
    key: "overdueCount",
    label: "Overdue",
  },
  {
    key: "dueThisWeekCount",
    label: "Due This Week",
  },
  {
    key: "completedThisWeekCount",
    label: "Completed This Week",
  },
  {
    key: "winsThisWeekCount",
    label: "Wins This Week",
  },
] as const;

export function WeekSummaryCards({
  overdueCount,
  dueThisWeekCount,
  completedThisWeekCount,
  winsThisWeekCount,
}: WeekSummaryCardsProps) {
  const values = {
    overdueCount,
    dueThisWeekCount,
    completedThisWeekCount,
    winsThisWeekCount,
  };

  return (
    <section className="grid gap-3 md:grid-cols-4">
      {SUMMARY_ITEMS.map((item) => (
        <div
          key={item.key}
          className="rounded-lg border border-black/10 bg-white p-4 shadow-sm"
        >
          <p className="text-sm font-medium uppercase tracking-[0.08em] text-zinc-500">
            {item.label}
          </p>
          <p className="mt-2 text-3xl font-semibold text-zinc-900">
            {values[item.key]}
          </p>
        </div>
      ))}
    </section>
  );
}
