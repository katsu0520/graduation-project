// やること一覧のステータスバッジ（元HTML .status-badge の4種）。
// 元HTML:
//   .status-badge.overdue   { background:#FFF0F2; color:var(--red); }         期限超過
//   .status-badge.due-today { background:#FFF7E5; color:#B8860B; }            本日締め切り
//   .status-badge.upcoming  { background:var(--sky); color:var(--brand); }    未提出
//   .status-badge.submitted { background:#EAF8F1; color:var(--green); }       提出済み
// 共通: padding:4px 10px; border-radius:12px; font-weight:700; font-size:13px; nowrap。

import type { TaskListStatusKey } from "@/lib/taskStatus";

type TaskStatusBadgeProps = {
  status: TaskListStatusKey;
  label: string;
};

const STATUS_CLASS: Record<TaskListStatusKey, string> = {
  overdue: "bg-[#FFF0F2] text-red",
  dueToday: "bg-[#FFF7E5] text-[#B8860B]",
  upcoming: "bg-sky text-brand",
  submitted: "bg-[#EAF8F1] text-green",
};

function TaskStatusBadge({ status, label }: TaskStatusBadgeProps) {
  return (
    <span
      className={`inline-flex rounded-[12px] px-[10px] py-[4px] text-[13px] font-bold whitespace-nowrap ${STATUS_CLASS[status]}`}
    >
      {label}
    </span>
  );
}

export default TaskStatusBadge;
