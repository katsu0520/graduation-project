import { notices } from "@/lib/dummy/noticeData";
import { tasks } from "@/lib/dummy/taskData";
import type { NoticeWithTask } from "@/types/notice";

export async function getNotices(): Promise<NoticeWithTask[]> {
  return [...notices]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .map((notice) => ({
      ...notice,
      task: tasks.find((task) => task.id === notice.taskId) ?? null,
    }));
}
