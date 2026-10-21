import type { GroupCategory } from "@/types/group";

export type Todo = {
  id: number;
  noticeId: number;
  groupId: number;
  groupHashtag: string;
  groupCategory: GroupCategory;
  title: string;
  body: string;
  authorName: string;
  senderRoleName: string | null;
  dueAt: string;
  formUrl: string | null;
  isRequired: boolean;
  submitted: boolean;
};
