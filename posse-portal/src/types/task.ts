import type { Notice } from "@/types/notice";

export type Task = {
  id: number;
  noticeId: number;
  title: string;
  body: string;
  dueAt: string;
  formUrl: string | null;
  isRequired: boolean;
  submitted: boolean;
};

export type TodoListItem = {
  id: number;
  groupName: string;
  title: string;
  dueAt: string;
  submittedAt: string | null;
};

export type TaskWithNotice = Task & {
  notice: Notice;
};
