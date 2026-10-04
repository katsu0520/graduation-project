import { supabase } from "@/lib/supabase/server";
import { CURRENT_USER_ID } from "@/lib/constants";
import { getUserGroupIds } from "./groupRepository";
import type { Task } from "@/types/task";

export async function getPendingTasks(): Promise<Task[]> {
  const groupIds = await getUserGroupIds();
  if (groupIds.length === 0) return [];

  const { data, error } = await supabase
    .from("tasks")
    .select(
      "id, notice_id, title, due_at, form_url, is_required, task_submissions(user_id), notices!inner()",
    )
    .in("notices.group_id", groupIds)
    .eq("task_submissions.user_id", CURRENT_USER_ID)
    .order("due_at", { ascending: true });

  if (error) throw error;

  return data
    .filter((task) => task.task_submissions.length === 0)
    .map((task) => ({
      id: task.id,
      noticeId: task.notice_id,
      title: task.title,
      body: "", // TODO: tasks に body カラム追加後に task.body に差し替え
      dueAt: task.due_at,
      formUrl: task.form_url,
      isRequired: task.is_required,
      submitted: false,
    }));
}
