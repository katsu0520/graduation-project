"use server";

import { revalidatePath } from "next/cache";
import {
  addNoticeFavorite,
  removeNoticeFavorite,
} from "@/lib/repository/noticeRepository";

export async function toggleNoticeFavoriteAction(
  noticeId: number,
  isFavorite: boolean,
): Promise<{ error: string } | undefined> {
  try {
    if (isFavorite) {
      await removeNoticeFavorite(noticeId);
    } else {
      await addNoticeFavorite(noticeId);
    }
  } catch {
    return { error: "お気に入りの更新に失敗しました" };
  }

  revalidatePath("/notices");
}
