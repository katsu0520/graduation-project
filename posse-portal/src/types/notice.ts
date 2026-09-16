import type { Task } from "./task";

export type Notice = {
  id: number;
  groupId: number;
  groupName: string;
  title: string;
  body: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  publishedAt: string;
  read: boolean;
  taskId: number | null;
};

export type NoticeWithTask = Notice & {
  task: Task | null;
};
