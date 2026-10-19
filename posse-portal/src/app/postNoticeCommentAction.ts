"use server";

import { revalidatePath } from "next/cache";
import { createNoticeComment } from "@/lib/repository/noticeRepository";

export async function postNoticeCommentAction(
  noticeId: number,
  body: string,
): Promise<{ error: string } | undefined> {
  const trimmedBody = body.trim();
  if (!trimmedBody) {
    return { error: "コメントを入力してください" };
  }
  try {
    await createNoticeComment(noticeId, trimmedBody);
  } catch {
    return { error: "コメントの投稿に失敗しました" };
  }

  revalidatePath("/group/[id]", "page");
}
