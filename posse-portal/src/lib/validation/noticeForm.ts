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

  if (title === "") return { error: "タイトルを入力してください" };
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

  return { notice: { title, body, attachments, tasks } };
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
