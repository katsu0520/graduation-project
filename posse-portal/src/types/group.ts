import type { NoticeListItem } from "@/types/notice";

export type GroupListItem = {
  id: number;
  name: string;
};

export type GroupWithNotices = GroupListItem & {
  notices: Pick<NoticeListItem, "id" | "title" | "publishedAt">[];
};
