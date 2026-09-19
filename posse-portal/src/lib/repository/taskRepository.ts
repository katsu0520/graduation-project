import { tasks } from "@/lib/dummy/taskData";
import { notices } from "@/lib/dummy/noticeData";
import type { TaskWithNotice } from "@/types/task";

export async function getPendingTasks(): Promise<TaskWithNotice[]> {
  return tasks
    .filter((task) => !task.submitted)
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt))
    .map((task) => ({
      ...task,
      notice: notices.find((notice) => notice.id === task.noticeId)!,
    }));
}
