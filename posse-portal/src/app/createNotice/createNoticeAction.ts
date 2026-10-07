"use server";

import { redirect } from "next/navigation";
import {
  NOTICE_ATTACHMENT_MAX_COUNT,
  NOTICE_ATTACHMENT_MAX_SIZE,
  NOTICE_ATTACHMENT_MIME_TYPES,
} from "@/lib/constants";
import { createNotice } from "@/lib/repository/noticeRepository";
import type { CreateTaskInput } from "@/types/notice";

export async function createNoticeAction(
  _prevState: { error: string } | undefined,
  formData: FormData,
): Promise<{ error: string } | undefined> {
  const groupId = Number(formData.get("groupId"));
  const title = String(formData.get("title") ?? "");
  const body = String(formData.get("body") ?? "");
  const attachments = formData
    .getAll("attachments")
    .filter((value): value is File => value instanceof File && value.size > 0);
  const tasks = parseTasks(formData.get("tasks"));

  if (!groupId) return { error: "グループを選択してください" };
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

  try {
    await createNotice({ groupId, title, body, attachments, tasks });
  } catch {
    return { error: "お知らせの作成に失敗しました" };
  }

  // redirectは内部で例外を投げるため、try/catchの外で呼ぶ
  // TODO: お知らせ一覧画面の作成後に、発信済みタブのURLに差し替え
  redirect("/notices?tab=sent");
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
