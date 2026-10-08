import type { Task } from "./task";

export type Notice = {
  id: number;
  groupId: number;
  groupName: string;
  title: string;
  body: string;
  authorName: string;
  publishedAt: string;
  read: boolean;
  taskId: number | null;
};

export type NoticeWithTask = Notice & {
  task: Task | null;
};

export type NoticeListItem = {
  id: number;
  groupId: number;
  groupName: string;
  title: string;
  publishedAt: string;
};

export type NoticeListItemWithAuthor = NoticeListItem & {
  authorName: string;
};

export type NoticeDetail = {
  id: number;
  groupName: string;
  title: string;
  body: string;
  authorName: string;
  publishedAt: string;
};

export type CreateNoticeInput = {
  groupId: number;
  title: string;
  body: string;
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
