export type TaskTag = "personal" | "all" | "term" | "class";

export type TaskStatus = "not-submitted" | "submitted";

export type TaskDueVariant = "red" | "gray" | "done";

export type TaskItem = {
  id: string;
  tag: TaskTag;
  tagLabel: string;
  name: string;
  status: TaskStatus;
  due: string;
  dueVariant: TaskDueVariant;
  overdue: boolean;
  required: boolean;
};

export function isImportantTask(task: TaskItem): boolean {
  return task.overdue && task.required && task.status === "not-submitted";
}

export type TaskTabKey = "not-submitted" | "all";
