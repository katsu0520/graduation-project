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
  // お知らせ種別。"mention" は自分宛メンション。未指定は通常のお知らせ扱い。
  type?: "notice" | "mention";
  // 一覧表示用の受信日時テキスト（例: "今日11:02"）。表示専用で日時計算はしない。
  displayTime?: string;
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
