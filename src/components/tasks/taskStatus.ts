import { type TaskStatus } from "@/components/today/types";

export const TASK_STATUS_OPTIONS: Array<{
  label: string;
  value: TaskStatus;
}> = [
  {
    label: "Not Started",
    value: "not_started",
  },
  {
    label: "In Progress",
    value: "in_progress",
  },
  {
    label: "Completed",
    value: "done",
  },
];

export function formatTaskStatusLabel(status: TaskStatus): string {
  switch (status) {
    case "not_started":
      return "Not started";
    case "in_progress":
      return "In progress";
    case "done":
      return "Completed";
  }
}
