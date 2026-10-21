"use client";

// グループ詳細「やること」詳細モーダル（元HTML #task-modal / openTaskModal()）。
// 一覧の行クリックで開く。共通 Modal（title="" で X のみ）を使い、本文を元HTML の順序で構成する:
//   kind-badge「やること」
//   ハッシュタグ(#グループ名) ＋「お知らせを見る →」リンク（紐づくお知らせへ移動。D4）
//   タイトル（やること名）
//   本文
//   必須/任意チップ ＋ 提出期限（超過=赤 / 本日=金 で強調）
//   footer: 提出済みラベル or 提出フォームリンク ＋「提出済みにする」ボタン
//
// 「提出済みにする」は onSubmit で親へ委譲する（提出状態の更新・toast・閉じるは親）。

import Modal from "@/components/common/Modal";
import Hashtag from "@/components/common/Hashtag";
import RoleBadge from "@/components/common/RoleBadge";
import RequiredChip from "@/components/common/RequiredChip";
import { getTaskListStatus, formatTaskDue } from "@/lib/taskStatus";
import type { Todo } from "@/types/task";

// チェックアイコン（kind-badge 用。元HTML ICON.check。18px）。
function CheckIcon() {
  return (
    <svg
      className="text-brand h-[18px] w-[18px] shrink-0"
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

type GroupTaskModalProps = {
  // 表示対象のやること。null のときは何も描画しない。
  todo: Todo | null;
  // 所属グループのタグ名（ハッシュタグ表示用）。
  groupHashtag: string;
  isOpen: boolean;
  onClose: () => void;
  // 「提出済みにする」押下時に呼ぶ（やること ID を渡す）。
  onSubmit: (taskId: number) => void;
  // 「お知らせを見る →」押下時に呼ぶ（紐づくお知らせ ID を渡す）。D4 で実装するまでは任意。
  onGoToNotice?: (noticeId: number) => void;
};

function GroupTaskModal({
  todo,
  groupHashtag,
  isOpen,
  onClose,
  onSubmit,
  onGoToNotice,
}: GroupTaskModalProps) {
  if (!todo) {
    return null;
  }

  const status = getTaskListStatus(todo.dueAt, todo.submitted);
  const dueLabel = formatTaskDue(todo.dueAt);
  const dueClass =
    status.key === "overdue"
      ? "text-red"
      : status.key === "dueToday"
        ? "text-[#B8860B]"
        : "";

  return (
    <Modal isOpen={isOpen} title="" onClose={onClose}>
      {/* kind-badge「やること」（元HTML .modal-kind-badge） */}
      <div className="text-brand flex items-center gap-[7px] text-[15px] font-extrabold">
        <CheckIcon />
        <span>やること</span>
      </div>

      {/* ハッシュタグ + 「お知らせを見る →」（元HTML .modal-top-row） */}
      <div className="flex items-center justify-between gap-[12px]">
        <Hashtag label={groupHashtag} category={todo.groupCategory} />
        {todo.noticeId && (
          <button
            type="button"
            onClick={() => onGoToNotice?.(todo.noticeId)}
            className="text-brand text-[13px] font-semibold whitespace-nowrap hover:underline"
          >
            お知らせを見る →
          </button>
        )}
      </div>

      {/* タイトル（元HTML .modal-big-title） */}
      <h2 className="text-brand-deep text-[27px] leading-[1.35] font-extrabold">
        {todo.title}
      </h2>

      {/* 送信者行（元HTML .modal-sender-line。発信者はサバリ） */}
      <div className="text-muted flex flex-wrap items-center gap-[8px] text-[14px]">
        <span>発信者</span>

        {todo.senderRoleName && <RoleBadge role={todo.senderRoleName} />}
        <span className="text-text font-bold">{todo.authorName}</span>
      </div>

      {/* 区切り線（元HTML .modal-divider） */}
      <hr className="border-border border-t" />

      {/* 本文（元HTML .modal-body-text。改行保持・折返し） */}
      <div className="text-body-text text-[15px] leading-[1.9] break-words whitespace-pre-line">
        {todo.body}
      </div>

      {/* 必須/任意 ＋ 提出期限（元HTML .task-modal-row1） */}
      <div className="text-muted flex flex-wrap items-center gap-[8px] text-[13.5px]">
        <RequiredChip required={todo.isRequired} />
        <span>提出期限</span>
        <span className={`font-bold ${dueClass}`}>{dueLabel}</span>
      </div>

      {/* フッター（元HTML .task-modal-footer）:
          提出済みラベル or 提出フォームリンク ＋「提出済みにする」ボタン */}
      <div className="flex flex-wrap items-center justify-end gap-[12px]">
        {todo.submitted ? (
          <span className="text-green mr-auto text-[13.5px] font-bold">
            提出済み
          </span>
        ) : null}
        {todo.formUrl && (
          <a
            href={todo.formUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="border-border text-brand hover:bg-page rounded-[8px] border bg-white px-[18px] py-[10px] text-[14.5px] font-bold whitespace-nowrap"
          >
            提出フォームを開く →
          </a>
        )}
        {!todo.submitted && (
          <button
            type="button"
            onClick={() => onSubmit(todo.id)}
            className="bg-brand hover:bg-ocean rounded-[8px] px-[20px] py-[10px] text-[14.5px] font-bold whitespace-nowrap text-white"
          >
            提出済みにする
          </button>
        )}
      </div>
    </Modal>
  );
}

export default GroupTaskModal;
