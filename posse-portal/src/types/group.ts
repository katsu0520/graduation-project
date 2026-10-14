import type { CreateNoticeInput, NoticeListItem } from "@/types/notice";

export type GroupListItem = {
  id: number;
  name: string;
};

export type GroupWithNotices = GroupListItem & {
  notices: Pick<NoticeListItem, "id" | "title" | "publishedAt">[];
};

export type GroupMemberInput = {
  userId: string;
  canPost: boolean;
};

export type CreateGroupInput = {
  name: string;
  description: string;
  members: GroupMemberInput[];
  notice: Omit<CreateNoticeInput, "groupId"> | null;
};

export type GroupCardItem = {
  id: number;
  name: string;
  description: string;
  memberCount: number;
  canPost: boolean;
};
