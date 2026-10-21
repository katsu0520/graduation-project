"use client";

// やること一覧テーブルの1行（元HTML .task-row）。
// 列: グループ(hashtag) / タスク名 / ステータス(status-badge) / 提出期限(時計アイコン + 日時)。
//
// 行の色分け（元HTML）:
//   期限超過   : bg #FFF7F7 / 左 3px 赤ボーダー / タスク名 赤
//   本日締め切り: bg #FFFDF4 / 左 3px 黄ボーダー / タスク名 #8a6500
//   提出済み   : タスク名 muted / hashtag を少し薄く（opacity .7）
//   未提出     : 装飾なし（タスク名 太字）
// 提出期限の色: 超過 赤 / 本日 #B8860B / 提出済み muted(通常太さ) / 未提出 muted。
//
// 行クリックで詳細モーダルを開く（issue4 で接続）。本 issue では onOpen は任意。

import { GROUP_CATEGORY_COLOR } from "@/lib/constants";
import TaskStatusBadge from "@/components/todo/TaskStatusBadge";
import { getTaskListStatus, formatTaskDue } from "@/lib/taskStatus";
import type { Todo } from "@/types/task";

type TaskTableRowProps = {
  todo: Todo;
  // 行クリックで詳細を開く（issue4）。
  onOpen?: (todoId: number) => void;
};

// 時計アイコン（元HTML col-due の時計 SVG）。
function ClockIcon() {
  return (
    <svg
      className="h-[14px] w-[14px] shrink-0 opacity-70"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function TaskTableRow({ todo, onOpen }: TaskTableRowProps) {
  const { key: statusKey, label: statusLabel } = getTaskListStatus(
    todo.dueAt,
    todo.submitted,
  );

  // 行の背景・左ボーダー（元HTML .is-overdue / .is-due-today）。
  const rowAccent =
    statusKey === "overdue"
      ? "bg-[#FFF7F7] border-l-[3px] border-l-red"
      : statusKey === "dueToday"
        ? "bg-[#FFFDF4] border-l-[3px] border-l-amber"
        : "";

  // タスク名の色・太さ。
  const nameClass =
    statusKey === "overdue"
      ? "text-red font-bold"
      : statusKey === "dueToday"
        ? "text-[#8a6500] font-bold"
        : statusKey === "submitted"
          ? "text-muted font-normal"
          : "text-text font-bold";

  // 提出期限の色・太さ（元HTML due-red / due-amber / due-done）。
  const dueClass =
    statusKey === "overdue"
      ? "text-red font-bold"
      : statusKey === "dueToday"
        ? "text-[#B8860B] font-bold"
        : statusKey === "submitted"
          ? "text-muted font-normal"
          : "text-muted font-bold";

  // 提出済みは hashtag を少し薄く（元: .is-submitted .hashtag opacity .7）。
  const tagFaded = statusKey === "submitted" ? "opacity-70" : "";

  return (
    // 元: .task-row（relative / flex / padding:16px 24px / gap:24px / border-bottom）
    <div
      className={`border-border relative flex cursor-pointer items-center gap-[24px] border-b px-[24px] py-[16px] transition-colors last:border-b-0 hover:bg-[#fafcff] ${rowAccent}`}
      onClick={() => onOpen?.(todo.id)}
    >
      {/* 列: グループ（元: .col-tag 96px / hashtag 90px） */}
      <div className="w-[96px] shrink-0">
        <span
          className={`inline-flex w-[90px] items-center justify-center overflow-hidden rounded-[6px] px-[6px] py-[2px] text-[12px] font-semibold text-ellipsis whitespace-nowrap ${tagFaded}`}
          style={{
            background: GROUP_CATEGORY_COLOR[todo.groupCategory].background,
            color: GROUP_CATEGORY_COLOR[todo.groupCategory].foreground,
          }}
          title={todo.groupHashtag}
        >
          #{todo.groupHashtag}
        </span>
      </div>

      {/* 列: タスク名（元: .col-name flex / margin-left:10px / 1行省略） */}
      <div className="ml-[10px] min-w-0 flex-1">
        <span
          className={`block overflow-hidden text-[15px] text-ellipsis whitespace-nowrap ${nameClass}`}
          title={todo.title}
        >
          {todo.title}
        </span>
      </div>

      {/* 列: ステータス（元: .col-status 108px） */}
      <div className="w-[108px] shrink-0">
        <TaskStatusBadge status={statusKey} label={statusLabel} />
      </div>

      {/* 列: 提出期限（元: .col-due 150px / 時計アイコン + 日時 / 1行省略） */}
      <div
        className={`inline-flex w-[150px] shrink-0 items-center justify-start gap-[5px] overflow-hidden text-[13.5px] text-ellipsis whitespace-nowrap ${dueClass}`}
      >
        <ClockIcon />
        {formatTaskDue(todo.dueAt)}
      </div>
    </div>
  );
}

export default TaskTableRow;
