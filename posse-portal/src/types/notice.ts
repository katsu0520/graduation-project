import type { Attachment } from "@/types/attachment";

export type NoticeListItem = {
  id: number;
  groupId: number;
  groupName: string;
  title: string;
  publishedAt: string;
};

export type NoticeTableItem = NoticeListItem & {
  authorName: string;
  authorRoleNames: string[];
  body: string;
  isRead: boolean;
  isFavorite: boolean;
};

export type NoticeDetail = {
  id: number;
  groupName: string | null;
  title: string;
  body: string;
  authorName: string;
  authorRoleNames: string[];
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
  authorRoleNames: string[];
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

export type CreateNoticeInput = {
  groupId: number;
  title: string;
  body: string;
  roleId: number;
  attachments: File[];
  tasks: CreateTaskInput[];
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
