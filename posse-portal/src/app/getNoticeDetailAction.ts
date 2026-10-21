"use server";

import { getNoticeDetail } from "@/lib/repository/noticeRepository";
import type { NoticeDetail } from "@/types/notice";

// 詳細を返すだけ。既読化は表示後に markNoticeAsReadAction で行う。
export async function getNoticeDetailAction(
  noticeId: number,
): Promise<NoticeDetail | null> {
  try {
    return await getNoticeDetail(noticeId);
  } catch {
    return null;
  }
}
