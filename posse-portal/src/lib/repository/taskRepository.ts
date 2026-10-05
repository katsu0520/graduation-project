import { supabase } from "@/lib/supabase/server";
import { CURRENT_USER_ID } from "@/lib/constants";
import { getUserGroupIds } from "./groupRepository";
import type { Task, TodoListItem } from "@/types/task";

export async function getPendingTasks(groupId?: number): Promise<Task[]> {
  const groupIds = await getUserGroupIds();
  const targetGroupIds =
    groupId === undefined ? groupIds : groupIds.filter((id) => id === groupId);
  if (targetGroupIds.length === 0) return [];

  const { data, error } = await supabase
    .from("tasks")
    .select(
      "id, notice_id, title, due_at, form_url, is_required, task_submissions(user_id), notices!inner()",
    )
    .in("notices.group_id", targetGroupIds)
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

export async function getAllTodos(): Promise<TodoListItem[]> {
  const groupIds = await getUserGroupIds();
  if (groupIds.length === 0) return [];

  const { data, error } = await supabase
    .from("tasks")
    .select(
      "id, title, due_at, task_submissions(submitted_at), notices!inner(groups(name))",
    )
    .in("notices.group_id", groupIds)
    .eq("task_submissions.user_id", CURRENT_USER_ID)
    .order("due_at", { ascending: true });

  if (error) throw error;

  const todos: TodoListItem[] = data.map((todo) => ({
    id: todo.id,
    groupName: todo.notices.groups.name,
    title: todo.title,
    dueAt: todo.due_at,
    submittedAt: todo.task_submissions[0]?.submitted_at ?? null,
  }));

  const pendingTodos = todos.filter((todo) => todo.submittedAt === null);
  const submittedTodos = todos
    .filter((todo) => todo.submittedAt !== null)
    .sort(
      (a, b) =>
        new Date(b.submittedAt!).getTime() - new Date(a.submittedAt!).getTime(),
    );

  return [...pendingTodos, ...submittedTodos];
}
