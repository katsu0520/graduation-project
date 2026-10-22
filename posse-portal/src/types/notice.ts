import type { Attachment } from "@/types/attachment";
import type { GroupCategory } from "@/types/group";

export type NoticeListItem = {
  id: number;
  groupId: number;
  groupHashtag: string;
  groupCategory: GroupCategory;
  title: string;
  publishedAt: string;
};

export type NoticeTableItem = NoticeListItem & {
  authorName: string;
  senderRoleName: string | null;
  body: string;
  isRead: boolean;
  isFavorite: boolean;
};

export type NoticeDetail = {
  id: number;
  // 所属グループの id。DM（個人宛）のときは null。「グループを見る」導線の出し分けに使う。
  groupId: number | null;
  groupHashtag: string | null;
  groupCategory: GroupCategory | null;
  title: string;
  body: string;
  authorName: string;
  senderRoleName: string | null;
  attachments: Attachment[];
  publishedAt: string;
  tasks: NoticeDetailTask[];
};

export type NoticeDetailTask = {
  id: number;
  title: string;
  dueAt: string;
  formUrl: string | null;
  isRequired: boolean;
};

export type GroupNotice = {
  id: number;
  title: string;
  body: string;
  authorName: string;
  senderRoleName: string | null;
  attachments: Attachment[];
  publishedAt: string;
  isRead: boolean;
  taskIds: number[];
  comments: NoticeComment[];
  unseenCommentCount: number;
};

export type NoticeComment = {
  id: number;
  authorName: string;
  authorRoleNames: string[];
  body: string;
  likeCount: number;
  isLiked: boolean;
};

export type NoticeContentInput = {
  title: string;
  body: string;
  attachments: File[];
  tasks: CreateTaskInput[];
};

export type CreateNoticeInput = NoticeContentInput & {
  groupId: number;
  roleId: number | null;
  recommendedUntil: string | null;
};

export type CreateDirectMessageInput = NoticeContentInput & {
  recipientId: string;
  roleId: number;
};

export type CreateTaskInput = {
  title: string;
  body: string | null;
  dueAt: string;
  formUrl: string | null;
  isRequired: boolean;
};

export type DmListItem = {
  id: number;
  title: string;
  publishedAt: string;
};

export type RecommendedNoticeItem = {
  id: number;
  groupId: number;
  title: string;
  body: string;
  groupHashtag: string;
  groupCategory: GroupCategory;
};
