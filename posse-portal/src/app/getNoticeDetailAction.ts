"use server";

import { getNoticeDetail } from "@/lib/repository/noticeRepository";
import type { NoticeDetail } from "@/types/notice";

export async function getNoticeDetailAction(
  noticeId: number,
): Promise<NoticeDetail | null> {
  try {
    return await getNoticeDetail(noticeId);
  } catch {
    return null;
  }
}
