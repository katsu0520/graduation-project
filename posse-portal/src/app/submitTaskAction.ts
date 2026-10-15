"use server";

import { revalidatePath } from "next/cache";
import { submitTask } from "@/lib/repository/taskRepository";

export async function submitTaskAction(
  taskId: number,
): Promise<{ error: string } | undefined> {
  try {
    await submitTask(taskId);
  } catch {
    return { error: "提出に失敗しました" };
  }

  // ホームを再取得し、提出済みのタスクを「やること」一覧から消す
  revalidatePath("/");
  revalidatePath("/todo");
  revalidatePath("/group/[id]", "page");
}
