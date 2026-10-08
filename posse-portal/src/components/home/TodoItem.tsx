"use client";

// 「やること」セクションのタスク1行。
// 元HTML .todo-item（左の丸 + タスク名 + 期限）を再現する表示専用コンポーネント。
// 期限が超過/本日締切のときは赤系で強調し、期限の前に「超過」「本日」ラベルを出す。
//
// Task 型は overdue/dueToday を持たないため、dueAt から算出する（lib/taskStatus に共通化）。
// クリックは後続 Issue（詳細モーダル）接続用に onClick で外へ委譲する。

import type { Task } from "@/types/task";
import { getTaskDueStatus, formatTaskDue } from "@/lib/taskStatus";

type TodoItemProps = {
  task: Task;
  onClick?: (taskId: number) => void;
};

function TodoItem({ task, onClick }: TodoItemProps) {
  // 期限アラート（超過/本日）と期限整形は共通ユーティリティで算出する。
  const { isAlert, flagText } = getTaskDueStatus(task.dueAt);

  const nameColor = isAlert ? "text-red" : "text-text";
  const dueColor = isAlert ? "text-red" : "text-muted";

  return (
    <button
      type="button"
      onClick={() => onClick?.(task.id)}
      className="hover:bg-mist flex w-full items-center gap-[10px] rounded-[8px] px-[6px] py-[8px] text-left transition-colors duration-150"
    >
      {/* 左の丸（元: .todo-dot 10px 円） */}
      <span
        className={`size-[10px] shrink-0 rounded-full border-2 ${
          isAlert ? "border-red" : "border-brand"
        }`}
      />

      {/* タスク名（1行省略） */}
      <span
        className={`min-w-0 flex-1 overflow-hidden text-[14px] font-medium text-ellipsis whitespace-nowrap ${nameColor}`}
      >
        {task.title}
      </span>

      {/* 期限（折り返さない）。アラート時は「超過」「本日」ラベルを赤背景＋白文字で前置。 */}
      <span
        className={`flex shrink-0 items-center gap-[6px] text-[12px] whitespace-nowrap ${dueColor}`}
      >
        {flagText && (
          <span className="bg-red rounded-[4px] px-[6px] py-[1px] text-[11px] font-semibold text-white">
            {flagText}
          </span>
        )}
        {formatTaskDue(task.dueAt)}
      </span>
    </button>
  );
}

export default TodoItem;
