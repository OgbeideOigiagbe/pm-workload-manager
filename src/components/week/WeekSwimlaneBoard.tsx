"use client";

import { type Task } from "@/components/today/types";
import { WeekTaskCard } from "@/components/week/WeekTaskCard";

export type WeekDay = {
  label: string;
  dateISO: string;
  dayNumber: string;
};

type WeekSwimlaneBoardProps = {
  days: WeekDay[];
  tasksByDay: Record<string, Task[]>;
  projectNamesById: Record<string, string>;
  onUpdateTaskStatus: (taskId: string, status: Task["status"]) => Promise<void>;
  pendingTaskId?: string | null;
};

export function WeekSwimlaneBoard({
  days,
  tasksByDay,
  projectNamesById,
  onUpdateTaskStatus,
  pendingTaskId,
}: WeekSwimlaneBoardProps) {
  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-zinc-900">Week Planning Board</h2>
        <p className="text-sm text-zinc-600">
          Tasks due this week are laid out day by day from Monday through Sunday.
        </p>
      </div>

      <div className="overflow-x-auto">
        <div className="grid min-w-[1120px] grid-cols-7 gap-3">
          {days.map((day) => {
            const tasks = tasksByDay[day.dateISO] ?? [];

            return (
              <div
                key={day.dateISO}
                className="rounded-lg border border-zinc-200 bg-zinc-50 p-3"
              >
                <header className="mb-3 border-b border-zinc-200 pb-3">
                  <p className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-500">
                    {day.label}
                  </p>
                  <p className="mt-1 text-2xl font-semibold text-zinc-900">
                    {day.dayNumber}
                  </p>
                </header>

                <div className="grid gap-3">
                  {tasks.length === 0 ? (
                    <div className="rounded-md border border-dashed border-zinc-200 bg-white px-3 py-4 text-sm text-zinc-500">
                      No tasks due.
                    </div>
                  ) : (
                    tasks.map((task) => (
                      <WeekTaskCard
                        key={task.id}
                        task={task}
                        projectName={
                          task.project_id ? projectNamesById[task.project_id] : undefined
                        }
                        onUpdateTaskStatus={onUpdateTaskStatus}
                        pendingTaskId={pendingTaskId}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
