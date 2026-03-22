import { loadEnvConfig } from "@next/env";

import { getDateRange } from "../src/lib/dateRanges";

function formatDateOnlyUTC(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function addUTCDays(value: Date, days: number): Date {
  const next = new Date(value.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

async function main() {
  loadEnvConfig(process.cwd());

  const {
    createProject,
    createTask,
    createWin,
    listTasksByRange,
    listWinsByRange,
    updateTask,
  } = await import("../src/lib/workloadService");

  const now = new Date();
  const todayISO = formatDateOnlyUTC(now);
  const nextWeekISO = formatDateOnlyUTC(addUTCDays(now, 7));
  const weekRange = getDateRange("week", todayISO);

  console.log("PM Workload Manager smoke test");
  console.log(`Reference date: ${todayISO}`);
  console.log(`Week window: ${weekRange.startISO} -> ${weekRange.endISO}`);

  const project = await createProject({
    name: `Smoke Test Project ${todayISO} ${now.toISOString()}`,
    description: "Created by scripts/smokeTest.ts",
    target_end_date: nextWeekISO,
  });

  const firstTask = await createTask({
    title: `Smoke test task due today ${todayISO}`,
    due_date: todayISO,
    status: "in_progress",
    priority: "p1",
    project_id: project.id,
    notes: "This task should be marked done during the smoke test.",
  });

  const secondTask = await createTask({
    title: `Smoke test task due next week ${nextWeekISO}`,
    due_date: nextWeekISO,
    status: "not_started",
    priority: "p2",
    project_id: project.id,
    notes: "This task should remain open after the smoke test.",
  });

  const completedTask = await updateTask(firstTask.id, {
    status: "done",
  });

  const win = await createWin({
    title: `Smoke test win ${todayISO}`,
    description: "Linked to the smoke test project and completed task.",
    date: todayISO,
    project_id: project.id,
    task_id: completedTask.id,
    category: "delivery",
  });

  const weekTasks = await listTasksByRange("week", todayISO);
  const weekWins = await listWinsByRange("week", todayISO);

  console.log("\nCreated records");
  console.log(`- Project: ${project.id} :: ${project.name}`);
  console.log(`- Task 1: ${completedTask.id} :: ${completedTask.title} :: ${completedTask.status}`);
  console.log(`- Task 2: ${secondTask.id} :: ${secondTask.title} :: ${secondTask.status}`);
  console.log(`- Win: ${win.id} :: ${win.title} :: ${win.date}`);

  console.log("\nWeek tasks");
  if (weekTasks.length === 0) {
    console.log("- No tasks returned for the current week range.");
  } else {
    for (const task of weekTasks) {
      console.log(`- ${task.id} :: ${task.title} :: due=${task.due_date ?? "none"} :: status=${task.status}`);
    }
  }

  console.log("\nWeek wins");
  if (weekWins.length === 0) {
    console.log("- No wins returned for the current week range.");
  } else {
    for (const entry of weekWins) {
      console.log(`- ${entry.id} :: ${entry.title} :: date=${entry.date}`);
    }
  }

  console.log("\nSmoke test completed successfully.");
}

main().catch((error) => {
  console.error("Smoke test failed.");
  console.error(error);
  process.exit(1);
});
