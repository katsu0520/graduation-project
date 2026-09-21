import { groups, groupMembers } from "@/lib/dummy/groupData";
import { notices } from "@/lib/dummy/noticeData";
import { tasks } from "@/lib/dummy/taskData";
import type { GroupDetail } from "@/types/group";
import type { NoticeWithTask } from "@/types/notice";
import type { TaskWithNotice } from "@/types/task";

export async function getGroupDetail(
  groupId: number,
): Promise<GroupDetail | null> {
  const group = groups.find((g) => g.id === groupId);
  if (!group) return null;

  const groupNotices: NoticeWithTask[] = notices
    .filter((notice) => notice.groupId === groupId)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .map((notice) => ({
      ...notice,
      task: tasks.find((task) => task.id === notice.taskId) ?? null,
    }));

  const noticeIds = new Set(groupNotices.map((notice) => notice.id));
  const groupTasks: TaskWithNotice[] = tasks
    .filter((task) => !task.submitted && noticeIds.has(task.noticeId))
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt))
    .map((task) => ({
      ...task,
      notice: notices.find((notice) => notice.id === task.noticeId)!,
    }));

  return {
    ...group,
    tasks: groupTasks,
    notices: groupNotices,
    members: groupMembers[groupId] ?? [],
  };
}
