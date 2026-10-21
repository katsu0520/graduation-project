"use client";

// やること一覧ページの詳細モーダル（元HTML #task-modal / openTaskModal）。
// ホームの TodoDetailModal とは別レイアウト（種別バッジ + 大タイトル + お知らせ遷移リンク +
// 提出済みラベル/ボタン）のため、一覧ページ専用に用意する。共通 Modal を土台にする。
//
// 構成（元HTML）:
//   kind-badge   : チェックアイコン + 「やること」
//   top-row      : Hashtag（グループ名） + 「お知らせを見る →」（紐づくお知らせがある時のみ）
//   big-title    : タスク名
//   sender-line  : ユーザーアイコン + 「発信者」 + RoleBadge（ロール有時） + 発信者名
//   divider      : 区切り線
//   body         : タスク本文（改行保持）
//   task-plain-row: 必須/任意チップ + 「提出期限」 + 期限（ステータス色）
//                   / フッター: 「提出済み」ラベル（提出済み時） or 「提出済みにする」ボタン
//
// 提出期限の色はステータス（超過=赤 / 本日=#B8860B / それ以外=既定）で切替。
// 「お知らせを見る」は onViewNotice、「提出済みにする」は onSubmit で親へ委譲する。

import Modal from "@/components/common/Modal";
import Hashtag from "@/components/common/Hashtag";
import RoleBadge from "@/components/common/RoleBadge";
import RequiredChip from "@/components/common/RequiredChip";
import { getTaskListStatus, formatTaskDue } from "@/lib/taskStatus";
import type { Todo } from "@/types/task";

type TodoListDetailModalProps = {
  // 表示対象のやること（紐づくお知らせ込み）。null のときは何も描画しない。
  todo: Todo | null;
  isOpen: boolean;
  onClose: () => void;
  // 「提出済みにする」押下時に呼ばれる。
  onSubmit: (taskId: number) => void;
  // 「お知らせを見る →」押下時に呼ばれる（紐づくお知らせの ID を渡す）。
  onViewNotice: (noticeId: number) => void;
  // 提出処理中かどうか
  isSubmitting: boolean;
};

// 種別バッジのチェックアイコン（元HTML modal-kind-badge の circle-check）。
function CheckBadgeIcon() {
  return (
    <svg
      className="h-[18px] w-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21.801 10A10 10 0 1 1 17 3.335" />
      <path d="m9 11 3 3L22 4" />
    </svg>
  );
}

// 発信者アイコン（元HTML sender-icon のユーザー SVG）。
function SenderIcon() {
  return (
    <span className="text-muted h-[17px] w-[17px] shrink-0">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="9" cy="7" r="4" />
        <path d="M1 21v-1a7 7 0 0 1 7-7h2a7 7 0 0 1 7 7v1" />
        <circle cx="19" cy="7" r="3" />
      </svg>
    </span>
  );
}

function TodoListDetailModal({
  todo,
  isOpen,
  onClose,
  onSubmit,
  onViewNotice,
  isSubmitting,
}: TodoListDetailModalProps) {
  if (!todo) {
    return null;
  }

  const status = getTaskListStatus(todo.dueAt, todo.submitted);
  const dueLabel = formatTaskDue(todo.dueAt);

  // 提出期限の文字色（元HTML openTaskModal の dueEl.style.color）。
  const dueColorClass =
    status.key === "overdue"
      ? "text-red"
      : status.key === "dueToday"
        ? "text-[#B8860B]"
        : "text-text";

  return (
    // 共通 Modal は header に title を出すが、一覧ページ版は title 無し（閉じるボタンのみ）。
    <Modal isOpen={isOpen} title="" onClose={onClose}>
      {/* 種別バッジ（元: .modal-kind-badge） */}
      <div className="text-brand inline-flex items-center gap-[7px] text-[15px] font-extrabold">
        <CheckBadgeIcon />
        <span>やること</span>
      </div>

      {/* 上段: ハッシュタグ + お知らせを見る（元: .modal-top-row） */}
      <div className="flex items-center justify-between gap-[12px]">
        <Hashtag label={todo.groupHashtag} category={todo.groupCategory} />
        <button
          type="button"
          onClick={() => onViewNotice(todo.noticeId)}
          className="text-brand text-[13px] font-semibold whitespace-nowrap hover:underline"
        >
          お知らせを見る →
        </button>
      </div>

      {/* 大タイトル（元: .modal-big-title 27px/800/brand-deep） */}
      <h2 className="text-brand-deep text-[27px] leading-[1.35] font-extrabold">
        {todo.title}
      </h2>

      {/* 発信者行（元: .modal-sender-line） */}
      <div className="text-muted flex flex-wrap items-center gap-[8px] text-[14px]">
        <SenderIcon />
        <span>発信者</span>
        {todo.senderRoleName && <RoleBadge role={todo.senderRoleName} />}
        <span className="text-text font-bold">{todo.authorName}</span>
      </div>

      {/* 区切り線（元: .modal-divider） */}
      <hr className="border-border my-[2px] border-t" />

      {/* 本文（元: .modal-body-text 改行保持・折返し） */}
      <div className="text-body-text text-[15px] leading-[1.9] break-words whitespace-pre-line">
        {todo.body}
      </div>

      {/* タスク情報（元: .task-plain-row） */}
      <div className="flex flex-col gap-[10px]">
        {/* 必須/任意 + 提出期限（元: .task-info-row1） */}
        <div className="text-muted flex flex-wrap items-center gap-[8px] text-[13.5px]">
          <RequiredChip required={todo.isRequired} />
          <span>提出期限</span>
          <span className={`font-bold ${dueColorClass}`}>{dueLabel}</span>
        </div>

        {/* フッター: 提出済みラベル or 提出済みにするボタン（元: .task-info-footer） */}
        <div className="flex flex-wrap items-center justify-end gap-[12px]">
          {todo.submitted ? (
            <span className="text-green text-[13.5px] font-bold">提出済み</span>
          ) : (
            <button
              type="button"
              onClick={() => onSubmit(todo.id)}
              disabled={isSubmitting}
              className="bg-brand hover:bg-ocean rounded-[8px] px-[20px] py-[10px] text-[14.5px] font-bold whitespace-nowrap text-white"
            >
              {isSubmitting ? "提出中..." : "提出済みにする"}
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}

export default TodoListDetailModal;
