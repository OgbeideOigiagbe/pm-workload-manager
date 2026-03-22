import { type Win } from "@/components/today/types";

type WinsSectionProps = {
  wins: Win[];
  title?: string;
  emptyMessage?: string;
};

export function WinsSection({
  wins,
  title = "Wins Logged Today",
  emptyMessage = "No wins logged today yet.",
}: WinsSectionProps) {
  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-zinc-900">{title}</h2>
        <span className="text-sm text-zinc-500">{wins.length}</span>
      </div>

      {wins.length === 0 ? (
        <p className="text-sm text-zinc-600">{emptyMessage}</p>
      ) : (
        <ul className="grid gap-3">
          {wins.map((win) => (
            <li
              key={win.id}
              className="rounded-md border border-zinc-200 px-3 py-3"
            >
              <p className="font-medium text-zinc-900">{win.title}</p>
              <p className="mt-1 text-sm text-zinc-600">Logged on {win.date}</p>
              {win.description ? (
                <p className="mt-2 text-sm text-zinc-600">{win.description}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
