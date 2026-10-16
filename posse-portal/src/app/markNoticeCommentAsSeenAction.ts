"use server";

import { revalidatePath } from "next/cache";
import {
  canUserViewNotice,
  markNoticeCommentAsSeen,
} from "@/lib/repository/noticeRepository";

export async function markNoticeCommentAsSeenAction(
  noticeId: number,
): Promise<{ error: string } | undefined> {
  try {
    if (!(await canUserViewNotice(noticeId))) {
      return { error: "このお知らせを閲覧できません" };
    }
    await markNoticeCommentAsSeen(noticeId);
  } catch {
    return { error: "コメントの確認状態の保存に失敗しました" };
  }

  revalidatePath("/group/[id]", "page");
}
