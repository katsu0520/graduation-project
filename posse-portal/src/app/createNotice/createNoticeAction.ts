"use server";

import {
  createNotice,
  createDirectMessage,
} from "@/lib/repository/noticeRepository";
import { parseNoticeForm } from "@/lib/validation/noticeForm";

export type CreateNoticeActionState =
  { error: string } | { success: true } | undefined;

export async function createNoticeAction(
  _prevState: CreateNoticeActionState,
  formData: FormData,
): Promise<CreateNoticeActionState> {
  const result = parseNoticeForm(formData);
  if ("error" in result) return result;

  const mode = formData.get("mode");

  if (mode === "group") {
    const groupIds = formData.getAll("groupIds").map(Number);
    if (groupIds.length === 0) return { error: "グループを選択してください" };
    if (groupIds.some((id) => !Number.isInteger(id) || id <= 0)) {
      return { error: "グループの指定が正しくありません" };
    }

    try {
      for (const groupId of groupIds) {
        await createNotice({ ...result.notice, groupId });
      }
    } catch {
      return { error: "お知らせの作成に失敗しました" };
    }
    return { success: true };
  }

  if (mode === "dm") {
    const recipientIds = formData.getAll("recipientIds").map(String);
    if (recipientIds.length === 0) return { error: "宛先を選択してください" };

    const roleId = result.notice.roleId;
    if (roleId === null) return { error: "DMは発信ロールを選択してください" };
    if (result.notice.recommendedUntil !== null) {
      return { error: "DMはおすすめに載せられません" };
    }

    try {
      for (const recipientId of recipientIds) {
        await createDirectMessage({ ...result.notice, recipientId, roleId });
      }
    } catch {
      return { error: "DMの送信に失敗しました" };
    }
    return { success: true };
  }
  return { error: "送信先の種類が正しくありません" };
}
