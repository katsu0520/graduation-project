import { notices } from "@/lib/dummy/noticeData";
import type { Notice } from "@/types/notice";

export async function getNotices(): Promise<Notice[]> {
  return [...notices].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );
}
