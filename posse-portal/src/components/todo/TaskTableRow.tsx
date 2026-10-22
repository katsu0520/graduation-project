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

  // ===== SP 用の見た目（元SP HTML .task-row / .stb / .due-cell / is-overdue 等） =====
  // 行アクセント（元SP: .is-overdue bg#FFF7F7 + 左3px赤 / .is-due-today bg#FFFDF4 + 左3px黄）。
  // Tailwind の inset ボックスシャドウで左ストリップを再現する。
  const spRowAccent =
    statusKey === "overdue"
      ? "bg-[#FFF7F7] shadow-[inset_3px_0_0_var(--color-red)]"
      : statusKey === "dueToday"
        ? "bg-[#FFFDF4] shadow-[inset_3px_0_0_var(--color-amber)]"
        : "";

  // SP タイトル色（元SP: .is-overdue .tt=red / .is-due-today .tt=#8a6500 / .is-submitted .tt=muted）。
  const spTitleClass =
    statusKey === "overdue"
      ? "text-red font-bold"
      : statusKey === "dueToday"
        ? "text-[#8a6500] font-bold"
        : statusKey === "submitted"
          ? "text-muted font-medium"
          : "text-text font-bold";

  // SP ステータスバッジ（元SP .stb: h18 / 10.5px / 角丸9 / 色は 4 種）。
  const spBadgeClass =
    statusKey === "overdue"
      ? "bg-[#FFF0F2] text-red"
      : statusKey === "dueToday"
        ? "bg-[#FFF7E5] text-[#B8860B]"
        : statusKey === "submitted"
          ? "bg-[#EAF8F1] text-green"
          : "bg-sky text-brand";

  // SP 期限セル色（元SP .due-cell.red/.amber/.done）。
  const spDueClass =
    statusKey === "overdue"
      ? "text-red font-bold"
      : statusKey === "dueToday"
        ? "text-[#B8860B] font-bold"
        : statusKey === "submitted"
          ? "text-muted font-medium"
          : "text-muted font-bold";

  return (
    <>
      {/* ===== SP（lg 未満）: カード行（元SP HTML .nrow.task-row） ===== */}
      {/* overdue/due-today 時は左右に -18px はみ出して帯を画面端まで広げる（元SP: margin:0 -18px）。 */}
      <div
        className={`flex cursor-pointer items-start gap-[10px] border-t border-border py-[14px] first:border-t-0 lg:hidden ${
          spRowAccent ? "px-[18px] -mx-[18px]" : ""
        } ${spRowAccent}`}
        onClick={() => onOpen?.(todo.id)}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-[8px]">
          {/* 1段目: タスク名（2行省略） + ステータスバッジ（元SP .nl1） */}
          <div className="flex items-start gap-[10px]">
            <span
              className={`min-w-0 flex-1 text-[13px] leading-[1.5] ${spTitleClass}`}
              style={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {todo.title}
            </span>
            <span
              className={`mt-[1px] inline-flex h-[18px] shrink-0 items-center rounded-[9px] px-[8px] text-[10.5px] font-bold whitespace-nowrap ${spBadgeClass}`}
            >
              {statusLabel}
            </span>
          </div>

          {/* 2段目: ハッシュタグ + 提出期限（右寄せ）（元SP .nl2） */}
          <div className="flex items-center gap-[6px]">
            <span
              className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[5px] px-[6px] py-[1px] text-[11px] font-bold text-ellipsis whitespace-nowrap ${tagFaded}`}
              style={{
                background: GROUP_CATEGORY_COLOR[todo.groupCategory].background,
                color: GROUP_CATEGORY_COLOR[todo.groupCategory].foreground,
              }}
              title={todo.groupHashtag}
            >
              #{todo.groupHashtag}
            </span>
            <span
              className={`ml-auto inline-flex shrink-0 items-center gap-[4px] text-[12px] ${spDueClass}`}
            >
              <ClockIcon />
              {formatTaskDue(todo.dueAt)}
            </span>
          </div>
        </div>
      </div>

      {/* ===== PC（lg 以上）: 表の 1 行（従来） ===== */}
      {/* 元: .task-row（relative / flex / padding:16px 24px / gap:24px / border-bottom） */}
      <div
        className={`border-border relative hidden cursor-pointer items-center gap-[24px] border-b px-[24px] py-[16px] transition-colors last:border-b-0 hover:bg-[#fafcff] lg:flex ${rowAccent}`}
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
    </>
  );
}

export default TaskTableRow;
