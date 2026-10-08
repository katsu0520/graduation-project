import type { Notice } from "@/types/notice";
import type { Attachment } from "@/types/attachment";

export type Task = {
  id: number;
  noticeId: number;
  title: string;
  dueAt: string;
  formUrl: string | null;
  isRequired: boolean;
  submitted: boolean;
  // 添付ファイル。未指定／空なら添付欄を表示しない（元HTML タスクモーダルの添付に対応）。
  attachments?: Attachment[];
};

export type TaskWithNotice = Task & {
  notice: Notice;
};
