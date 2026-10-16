"use server";

import { revalidatePath } from "next/cache";
import {
  addNoticeCommentLike,
  removeNoticeCommentLike,
} from "@/lib/repository/noticeRepository";

export async function toggleNoticeCommentLikeAction(
  commentId: number,
  isLiked: boolean,
): Promise<{ error: string } | undefined> {
  try {
    if (isLiked) {
      await removeNoticeCommentLike(commentId);
    } else {
      await addNoticeCommentLike(commentId);
    }
  } catch {
    return { error: "リアクションの更新に失敗しました" };
  }

  revalidatePath("/group/[id]", "page");
}
