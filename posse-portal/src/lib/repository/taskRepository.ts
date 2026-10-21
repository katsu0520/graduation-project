import { supabase } from "@/lib/supabase/server";
import { getUserGroupIds } from "@/lib/repository/groupRepository";
import type { Todo } from "@/types/task";
import { getCurrentUserId } from "@/lib/supabase/auth";

export async function getPendingTasks(groupId?: number): Promise<Todo[]> {
  const userId = await getCurrentUserId();
  const groupIds = await getUserGroupIds();
  const targetGroupIds =
    groupId === undefined ? groupIds : groupIds.filter((id) => id === groupId);
  if (targetGroupIds.length === 0) return [];

  const { data, error } = await supabase
    .from("tasks")
    .select(
      "id, notice_id, title, body, due_at, form_url, is_required, task_submissions(user_id), notices!inner(groups!inner(id,hashtag,category), author:profiles!author_id(name),role:roles!role_id(name))",
    )
    .in("notices.group_id", targetGroupIds)
    .eq("task_submissions.user_id", userId)
    .order("due_at", { ascending: true });

  if (error) throw error;

  return data
    .filter((task) => task.task_submissions.length === 0)
    .map((task) => ({
      id: task.id,
      noticeId: task.notice_id,
      groupId: task.notices.groups.id,
      groupHashtag: task.notices.groups.hashtag,
      groupCategory: task.notices.groups.category,
      title: task.title,
      body: task.body ?? "",
      authorName: task.notices.author.name,
      senderRoleName: task.notices.role?.name ?? null,
      dueAt: task.due_at,
      formUrl: task.form_url,
      isRequired: task.is_required,
      submitted: false,
    }));
}

export async function getAllTodos(groupId?: number): Promise<Todo[]> {
  const userId = await getCurrentUserId();
  const groupIds = await getUserGroupIds();
  const targetGroupIds =
    groupId === undefined ? groupIds : groupIds.filter((id) => id === groupId);
  if (targetGroupIds.length === 0) return [];

  const { data, error } = await supabase
    .from("tasks")
    .select(
      "id, notice_id,title, body, due_at, form_url, is_required, task_submissions(submitted_at), notices!inner(groups!inner(id,hashtag, category), author:profiles!author_id(name), role:roles!role_id(name))",
    )
    .in("notices.group_id", targetGroupIds)
    .eq("task_submissions.user_id", userId)
    .order("due_at", { ascending: true });

  if (error) throw error;

  const todos = data.map((todo) => ({
    id: todo.id,
    noticeId: todo.notice_id,
    groupId: todo.notices.groups.id,
    groupHashtag: todo.notices.groups.hashtag,
    groupCategory: todo.notices.groups.category,
    title: todo.title,
    body: todo.body ?? "",
    authorName: todo.notices.author.name,
    senderRoleName: todo.notices.role?.name ?? null,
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
  const userId = await getCurrentUserId();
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
      { task_id: taskId, user_id: userId },
      { onConflict: "task_id,user_id", ignoreDuplicates: true },
    );

  if (error) throw error;
}
