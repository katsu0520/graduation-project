import { tasks } from "@/lib/dummy/taskData";
import type { Task } from "@/types/task";

export async function getPendingTasks(): Promise<Task[]> {
  return tasks
    .filter((task) => !task.submitted)
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt));
}
