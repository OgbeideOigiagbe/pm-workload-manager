"use client";

import { TASK_STATUS_OPTIONS } from "@/components/tasks/taskStatus";
import { type TaskStatus } from "@/components/today/types";

type TaskStatusButtonsProps = {
  currentStatus: TaskStatus;
  isPending?: boolean;
  onUpdateStatus: (status: TaskStatus) => Promise<void>;
};

export function TaskStatusButtons({
  currentStatus,
  isPending,
  onUpdateStatus,
}: TaskStatusButtonsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {TASK_STATUS_OPTIONS.map((option) => {
        const isActive = option.value === currentStatus;

        return (
          <button
            key={option.value}
            className={`rounded-md px-3 py-2 text-sm font-medium transition ${
              isActive
                ? "bg-zinc-900 text-white"
                : "border border-zinc-300 bg-white text-zinc-800 hover:border-zinc-500 hover:text-zinc-950"
            } disabled:cursor-not-allowed disabled:opacity-50`}
            type="button"
            onClick={() => void onUpdateStatus(option.value)}
            disabled={isPending}
            aria-pressed={isActive}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
