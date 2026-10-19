"use server";

import { revalidatePath } from "next/cache";
import {
  canUserViewNotice,
  markNoticeAsRead,
} from "@/lib/repository/noticeRepository";

export async function markNoticeAsReadAction(
  noticeId: number,
): Promise<{ error: string } | undefined> {
  try {
    if (!(await canUserViewNotice(noticeId))) {
      return { error: "このお知らせは閲覧できません" };
    }
    await markNoticeAsRead(noticeId);
  } catch {
    return { error: "既読の保存に失敗しました" };
  }

  revalidatePath("/");
  revalidatePath("/notices");
  revalidatePath("/group/[id]", "page");
}
