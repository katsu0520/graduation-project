"use server";

import { revalidatePath } from "next/cache";
import {
  getNoticeDetail,
  markNoticeAsRead,
} from "@/lib/repository/noticeRepository";
import type { NoticeDetail } from "@/types/notice";

export async function getNoticeDetailAction(
  noticeId: number,
): Promise<NoticeDetail | null> {
  try {
    const detail = await getNoticeDetail(noticeId);
    if (!detail) return null;

    // 詳細を開いたら既読にする
    await markNoticeAsRead(noticeId);

    // ホーム・お知らせ一覧を再取得し、未読表示を更新する
    revalidatePath("/");
    revalidatePath("/notices");

    return detail;
  } catch {
    return null;
  }
}
