import type { NoticeWithTask } from "@/types/notice";
import type { TaskWithNotice } from "@/types/task";

export type GroupMember = {
  id: number;
  name: string;
  posse: string;
  term: string;
  canEdit: boolean;
};

export type Group = {
  id: number;
  name: string;
  subtitle: string;
  description: string;
};

export type GroupDetail = Group & {
  tasks: TaskWithNotice[];
  notices: NoticeWithTask[];
  members: GroupMember[];
};
