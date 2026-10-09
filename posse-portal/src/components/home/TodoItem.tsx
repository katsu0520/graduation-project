"use client";

// 「やること」セクションのタスク1行。
// 元HTML .todo-item（左の丸 + タスク名 + 期限）を再現する表示専用コンポーネント。
// 期限が超過/本日締切のときは赤系で強調し、期限の前に「超過」「本日」ラベルを出す。
//
// Task 型は overdue/dueToday を持たないため、dueAt から算出する。
// クリックは後続 Issue（詳細モーダル）接続用に onClick で外へ委譲する。

import type { Task } from "@/types/task";

type TodoItemProps = {
  task: Task;
  onClick?: (taskId: number) => void;
};

// 期限表示用: "MM/DD HH:mm"（元HTMLの 09/15 12:00 形式）。
function formatDue(dateString: string): string {
  const date = new Date(dateString);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const mi = String(date.getMinutes()).padStart(2, "0");
  return `${mm}/${dd} ${hh}:${mi}`;
}

// 当日判定（ローカル日付の年月日が一致するか）。
function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function TodoItem({ task, onClick }: TodoItemProps) {
  const due = new Date(task.dueAt);
  const now = new Date();

  // 本日締切: 同じ日付。超過: 現在時刻を過ぎている & 当日ではない。
  const dueToday = isSameDay(due, now);
  const overdue = due.getTime() < now.getTime() && !dueToday;

  // 両方該当時は overdue を優先（本日中かつ時刻超過は overdue にならない設計）。
  const flagText = overdue ? "超過" : dueToday ? "本日" : "";
  const isAlert = overdue || dueToday;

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
        {formatDue(task.dueAt)}
      </span>
    </button>
  );
}

export default TodoItem;
