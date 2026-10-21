"use server";

import { revalidatePath } from "next/cache";
import {
  canUserReadNotice,
  markNoticeAsRead,
} from "@/lib/repository/noticeRepository";

// お知らせモーダルの「既読」ボタンから呼ぶ。
export async function confirmNoticeReadAction(
  noticeId: number,
): Promise<{ error: string } | undefined> {
  try {
    if (!(await canUserReadNotice(noticeId))) {
      return { error: "このお知らせは閲覧できません" };
    }
    await markNoticeAsRead(noticeId);
  } catch {
    return { error: "既読の保存に失敗しました" };
  }

  // ホーム・お知らせ一覧を再取得し、未読表示を更新する
  revalidatePath("/");
  revalidatePath("/notices");
}
