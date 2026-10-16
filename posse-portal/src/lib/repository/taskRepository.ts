import { supabase } from "@/lib/supabase/server";
import { CURRENT_USER_ID } from "@/lib/constants";
import { getUserGroupIds } from "./groupRepository";
import type { Todo } from "@/types/task";

export async function getPendingTasks(groupId?: number): Promise<Todo[]> {
  const groupIds = await getUserGroupIds();
  const targetGroupIds =
    groupId === undefined ? groupIds : groupIds.filter((id) => id === groupId);
  if (targetGroupIds.length === 0) return [];

  const { data, error } = await supabase
    .from("tasks")
    .select(
      "id, notice_id, title, body, due_at, form_url, is_required, task_submissions(user_id), notices!inner(group_id, groups(name), author:profiles!author_id(name, user_roles(roles(name))))",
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
      groupId: task.notices.group_id,
      groupName: task.notices.groups.name,
      title: task.title,
      body: task.body ?? "",
      authorName: task.notices.author.name,
      authorRoleNames: task.notices.author.user_roles.map(
        (userRole) => userRole.roles.name,
      ),
      dueAt: task.due_at,
      formUrl: task.form_url,
      isRequired: task.is_required,
      submitted: false,
    }));
}

export async function getAllTodos(groupId?: number): Promise<Todo[]> {
  const groupIds = await getUserGroupIds();
  const targetGroupIds =
    groupId === undefined ? groupIds : groupIds.filter((id) => id === groupId);
  if (targetGroupIds.length === 0) return [];

  const { data, error } = await supabase
    .from("tasks")
    .select(
      "id, notice_id,title, body, due_at, form_url, is_required, task_submissions(submitted_at), notices!inner(group_id, groups(name), author:profiles!author_id(name, user_roles(roles(name))))",
    )
    .in("notices.group_id", targetGroupIds)
    .eq("task_submissions.user_id", CURRENT_USER_ID)
    .order("due_at", { ascending: true });

  if (error) throw error;

  const todos = data.map((todo) => ({
    id: todo.id,
    noticeId: todo.notice_id,
    groupId: todo.notices.group_id,
    groupName: todo.notices.groups.name,
    title: todo.title,
    body: todo.body ?? "",
    authorName: todo.notices.author.name,
    authorRoleNames: todo.notices.author.user_roles.map(
      (userRole) => userRole.roles.name,
    ),
    dueAt: todo.due_at,
    formUrl: todo.form_url,
    isRequired: todo.is_required,
    submittedAt: todo.task_submissions[0]?.submitted_at ?? null,
  }));

  const pendingTodos = todos.filter((todo) => todo.submittedAt === null);
  const submittedTodos = todos
    .filter((todo) => todo.submittedAt !== null)
    .sort(
      (a, b) =>
        new Date(b.submittedAt!).getTime() - new Date(a.submittedAt!).getTime(),
    );

  // 並び替えに使ったsubmittedAtを提出済みかどうか(submitted)に変換して返す
  return [...pendingTodos, ...submittedTodos].map(
    ({ submittedAt, ...todo }) => ({
      ...todo,
      submitted: submittedAt !== null,
    }),
  );
}

export async function submitTask(taskId: number): Promise<void> {
  const groupIds = await getUserGroupIds();

  const { data: task, error: taskError } = await supabase
    .from("tasks")
    .select("id, notices!inner(group_id)")
    .eq("id", taskId)
    .in("notices.group_id", groupIds)
    .maybeSingle();

  if (taskError) throw taskError;
  if (!task) throw new Error("このタスクは提出できません");

  const { error } = await supabase
    .from("task_submissions")
    .upsert(
      { task_id: taskId, user_id: CURRENT_USER_ID },
      { onConflict: "task_id,user_id", ignoreDuplicates: true },
    );

  if (error) throw error;
}
