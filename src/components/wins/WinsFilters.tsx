"use client";

import { type Project } from "@/components/today/types";

export type WinsFilterValues = {
  dateFrom: string;
  dateTo: string;
  projectId: string;
  category: string;
  search: string;
};

type WinsFiltersProps = {
  projects: Project[];
  value: WinsFilterValues;
  onChange: (next: WinsFilterValues) => void;
  onApply: () => void;
  onClear: () => void;
};

export function WinsFilters({
  projects,
  value,
  onChange,
  onApply,
  onClear,
}: WinsFiltersProps) {
  function update<K extends keyof WinsFilterValues>(
    key: K,
    nextValue: WinsFilterValues[K],
  ) {
    onChange({
      ...value,
      [key]: nextValue,
    });
  }

  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
      <div className="mb-3">
        <h2 className="text-lg font-semibold text-zinc-900">Filters</h2>
        <p className="text-sm text-zinc-600">
          Narrow wins by date, project, category, or search terms.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Date From</span>
          <input
            className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
            type="date"
            value={value.dateFrom}
            onChange={(event) => update("dateFrom", event.target.value)}
          />
        </label>

        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Date To</span>
          <input
            className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
            type="date"
            value={value.dateTo}
            onChange={(event) => update("dateTo", event.target.value)}
          />
        </label>

        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Project</span>
          <select
            className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
            value={value.projectId}
            onChange={(event) => update("projectId", event.target.value)}
          >
            <option value="">All projects</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Category</span>
          <input
            className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
            value={value.category}
            onChange={(event) => update("category", event.target.value)}
            placeholder="general"
          />
        </label>

        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Search</span>
          <input
            className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
            value={value.search}
            onChange={(event) => update("search", event.target.value)}
            placeholder="title or description"
          />
        </label>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-700"
          type="button"
          onClick={onApply}
        >
          Apply Filters
        </button>
        <button
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 transition hover:border-zinc-500 hover:text-zinc-950"
          type="button"
          onClick={onClear}
        >
          Clear
        </button>
      </div>
    </section>
  );
}
