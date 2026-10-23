"use server";

import { getNoticeDetail } from "@/lib/repository/noticeRepository";
import type { NoticeDetail } from "@/types/notice";

// 詳細を返すだけ。既読化はモーダルの「既読」ボタン（confirmNoticeReadAction）で行う。
export async function getNoticeDetailAction(
  noticeId: number,
): Promise<NoticeDetail | null> {
  try {
    return await getNoticeDetail(noticeId);
  } catch {
    return null;
  }
}
