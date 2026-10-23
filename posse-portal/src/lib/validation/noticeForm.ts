import {
  NOTICE_ATTACHMENT_MAX_COUNT,
  NOTICE_ATTACHMENT_MAX_SIZE,
  NOTICE_ATTACHMENT_MIME_TYPES,
} from "@/lib/constants";
import type { CreateNoticeInput, CreateTaskInput } from "@/types/notice";

export function parseNoticeForm(
  formData: FormData,
): { notice: Omit<CreateNoticeInput, "groupId"> } | { error: string } {
  const title = String(formData.get("title") ?? "");
  const body = String(formData.get("body") ?? "");
  const attachments = formData
    .getAll("attachments")
    .filter((value): value is File => value instanceof File && value.size > 0);
  const tasks = parseTasks(formData.get("tasks"));
  const rawRoleId = formData.get("roleId");
  const roleId = rawRoleId ? Number(rawRoleId) : null;
  const recommendedUntil = parseRecommendedUntil(
    formData.get("recommendWeeks"),
    formData.get("recommendDate"),
  );

  if (title === "") return { error: "タイトルを入力してください" };
  if (roleId !== null && (!Number.isInteger(roleId) || roleId <= 0)) {
    return { error: "発信ロールを選択してください" };
  }
  if (recommendedUntil === undefined) {
    return { error: "おすすめの掲載期間が正しくありません" };
  }
  if (recommendedUntil !== null && roleId === null) {
    return { error: "おすすめに載せるには、発信ロールを選択してください" };
  }
  if (attachments.length > NOTICE_ATTACHMENT_MAX_COUNT) {
    return { error: "添付ファイルは2個までです" };
  }
  if (attachments.some((file) => file.size > NOTICE_ATTACHMENT_MAX_SIZE)) {
    return { error: "添付ファイルは1つ10MBまでです" };
  }
  if (
    attachments.some(
      (file) => !NOTICE_ATTACHMENT_MIME_TYPES.includes(file.type),
    )
  ) {
    return { error: "添付できるのはPDF・PNG・JPEGのみです" };
  }
  if (tasks === null) return { error: "タスクの入力内容が正しくありません" };

  return {
    notice: { title, body, roleId, attachments, tasks, recommendedUntil },
  };
}

function parseTasks(
  rawTasks: FormDataEntryValue | null,
): CreateTaskInput[] | null {
  if (!rawTasks) return [];

  let tasks: CreateTaskInput[];
  try {
    tasks = JSON.parse(String(rawTasks));
  } catch {
    return null;
  }

  if (!Array.isArray(tasks)) return null;

  const isValid = tasks.every(
    (task) => task.title !== "" && !Number.isNaN(Date.parse(task.dueAt)),
  );

  return isValid ? tasks : null;
}

function parseRecommendedUntil(
  rawWeeks: FormDataEntryValue | null,
  rawDate: FormDataEntryValue | null,
): string | null | undefined {
  if (!rawWeeks) return null;

  const now = new Date();
  if (rawWeeks === "1" || rawWeeks === "2") {
    const until = new Date(now);
    until.setDate(until.getDate() + Number(rawWeeks) * 7);
    return until.toISOString();
  }

  if (rawWeeks === "date") {
    const date = String(rawDate);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return undefined;
    const until = new Date(`${date}T23:59:59+09:00`);
    if (Number.isNaN(until.getTime()) || until < now) return undefined;
    return until.toISOString();
  }

  return undefined;
}
