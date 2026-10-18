export type Todo = {
  id: number;
  noticeId: number;
  groupId: number;
  groupName: string;
  title: string;
  body: string;
  authorName: string;
  senderRoleName: string | null;
  dueAt: string;
  formUrl: string | null;
  isRequired: boolean;
  submitted: boolean;
};
