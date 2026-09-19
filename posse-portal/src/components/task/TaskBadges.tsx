import type { TaskStatus, TaskTag } from "@/components/task/types";

const taskTagColorClass: Record<TaskTag, string> = {
  personal: "bg-[#e6f4fb] text-[#0b6b8a]",
  all: "bg-[#f3f4f6] text-[#4b5563]",
  term: "bg-[#eaf7ee] text-[#2e7d32]",
  class: "bg-[#ede9fe] text-[#6d28d9]",
};

const taskStatusColorClass: Record<TaskStatus, string> = {
  "not-submitted": "bg-[#fff0f0] text-[#ff5c5c]",
  submitted: "bg-[#eaf7ee] text-[#2e7d32]",
};

const taskStatusLabel: Record<TaskStatus, string> = {
  "not-submitted": "未提出",
  submitted: "提出済み",
};

type TaskDotProps = {
  show?: boolean;
  wrapperClassName?: string;
};

export function TaskDot({ show = true, wrapperClassName }: TaskDotProps) {
  const dot = show ? (
    <span className="size-1.5 rounded-full bg-[#ff5c5c]" />
  ) : null;

  if (!wrapperClassName) return dot;

  return (
    <span
      className={`flex shrink-0 items-center justify-center ${wrapperClassName}`}
    >
      {dot}
    </span>
  );
}

type TaskTagBadgeProps = {
  tag: TaskTag;
  label: string;
  dimmed?: boolean;
};

export function TaskTagBadge({
  tag,
  label,
  dimmed = false,
}: TaskTagBadgeProps) {
  return (
    <span
      className={`inline-flex rounded px-2 py-0.5 text-[13px] font-medium ${taskTagColorClass[tag]} ${dimmed ? "opacity-70" : ""}`}
    >
      {label}
    </span>
  );
}

type TaskStatusBadgeProps = {
  status: TaskStatus;
};

export function TaskStatusBadge({ status }: TaskStatusBadgeProps) {
  return (
    <span
      className={`inline-flex rounded-xl px-2.5 py-1 text-sm font-semibold whitespace-nowrap ${taskStatusColorClass[status]}`}
    >
      {taskStatusLabel[status]}
    </span>
  );
}

export function TaskImportantBadge() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[#ff5c5c] px-2 py-0.5 text-xs font-bold whitespace-nowrap text-white">
      ⚠ 重要
    </span>
  );
}
