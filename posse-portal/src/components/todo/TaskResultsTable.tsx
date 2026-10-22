"use client";

// やること一覧の結果テーブル（issue2）。元HTML の .results-table（表頭 + 行 + 0件）を再現。
//
// 構成（元HTML）:
//   table-head : グループ / タスク名 / ステータス / 提出期限（すべて左揃え）
//   task-row ×N: TaskTableRow（ステータスのバッジと行の色分け）
//   0件        : 「条件に一致するタスクはありません」
//
// 並びはgetAllTodosの順(未提出を期限の近い順 → 提出済みを提出の新しい順)。
// タブ切り替え・件数・ページネーションは issue3、行クリックのモーダルは issue4 で接続する。

import TaskTableRow from "@/components/todo/TaskTableRow";
import type { Todo } from "@/types/task";

type TaskResultsTableProps = {
  // 表示対象のタスク（親で絞り込み済み）。
  todos: Todo[];
  onOpen?: (taskId: number) => void;
};

// 表頭セル（左揃え・muted・13px/700）。元: .table-head p。
function HeadCell({ className, label }: { className: string; label: string }) {
  return (
    <p className={`text-muted text-[13px] font-bold ${className}`}>{label}</p>
  );
}

function TaskResultsTable({ todos, onOpen }: TaskResultsTableProps) {
  return (
    <>
      {/* ===== SP（lg 未満）: カード行リスト（元SP HTML #task-table-body / .nrow.task-row） =====
          枠線やmist表頭は無く、区切り線で積む。期限超過/本日は左ストリップで強調。 */}
      <div className="lg:hidden">
        {todos.length > 0 ? (
          todos.map((todo) => (
            <TaskTableRow key={todo.id} todo={todo} onOpen={onOpen} />
          ))
        ) : (
          <div className="text-muted py-[24px] text-center text-[13px]">
            該当するタスクはありません
          </div>
        )}
      </div>

      {/* ===== PC（lg 以上）: 従来の表レイアウト ===== */}
      {/* 元: .results-table（枠 + 角丸12 + overflow hidden） */}
      <div className="border-border hidden w-full overflow-hidden rounded-[12px] border lg:block">
        {/* 表頭（元: .table-head / mist 背景 / padding:12px 24px / gap:24px） */}
        <div className="bg-mist border-border flex items-center gap-[24px] border-b px-[24px] py-[12px]">
          <HeadCell className="w-[96px] shrink-0" label="グループ" />
          <HeadCell className="ml-[10px] min-w-0 flex-1" label="タスク名" />
          <HeadCell className="w-[108px] shrink-0" label="ステータス" />
          <HeadCell className="w-[150px] shrink-0" label="提出期限" />
        </div>

        {/* 本文（0件時は空表示） */}
        {todos.length > 0 ? (
          todos.map((todo) => (
            <TaskTableRow key={todo.id} todo={todo} onOpen={onOpen} />
          ))
        ) : (
          <div className="text-muted px-[24px] py-[36px] text-center text-[14px]">
            条件に一致するタスクはありません
          </div>
        )}
      </div>
    </>
  );
}

export default TaskResultsTable;
