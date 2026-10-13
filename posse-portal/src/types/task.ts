export type Task = {
  id: number;
  noticeId: number;
  groupName: string;
  title: string;
  body: string;
  authorName: string;
  authorRoleNames: string[];
  dueAt: string;
  formUrl: string | null;
  isRequired: boolean;
  submitted: boolean;
};

export type TodoListItem = {
  id: number;
  groupId: number;
  groupName: string;
  title: string;
  dueAt: string;
  submittedAt: string | null;
};
