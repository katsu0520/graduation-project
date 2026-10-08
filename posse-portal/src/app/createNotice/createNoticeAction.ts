"use server";

import { redirect } from "next/navigation";
import { createNotice } from "@/lib/repository/noticeRepository";
import { parseNoticeForm } from "@/lib/validation/noticeForm";

export async function createNoticeAction(
  _prevState: { error: string } | undefined,
  formData: FormData,
): Promise<{ error: string } | undefined> {
  const groupId = Number(formData.get("groupId"));
  if (!groupId) return { error: "グループを選択してください" };

  const result = parseNoticeForm(formData);
  if ("error" in result) return result;

  try {
    await createNotice({ ...result.notice, groupId });
  } catch {
    return { error: "お知らせの作成に失敗しました" };
  }

  // redirectは内部で例外を投げるため、try/catchの外で呼ぶ
  // TODO: お知らせ一覧画面の作成後に、発信済みタブのURLに差し替え
  redirect("/notices?tab=sent");
}
