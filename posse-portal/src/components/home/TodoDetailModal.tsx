"use client";

// やること（todo）詳細モーダル。元HTML の openTaskModal が組み立てる内容を再現する。
// 表示順（元HTML タスクモーダル #task-modal の構成）:
//   メタ行     : Hashtag（所属グループ名）
//   送信者行   : RoleBadge（全ロール） + 送信者名
//   本文       : タスク本文（改行保持・折返し）
//   タスクカード: 提出期限（超過/本日フラグ付き） + 必須/任意チップ + 提出フォームリンク
//   footer     : 「閉じる」+ 「提出済みにする」
//
// 期限アラート（超過/本日）は lib/taskStatus で算出する。
// 「提出済みにする」押下は onSubmit で親へ委譲し、提出処理・toast・閉じるは親が行う。

import Link from "next/link";
import Modal from "@/components/common/Modal";
import Hashtag from "@/components/common/Hashtag";
import RoleBadge from "@/components/common/RoleBadge";
import RequiredChip from "@/components/common/RequiredChip";
import { getTaskDueStatus, formatTaskDue } from "@/lib/taskStatus";
import type { Todo } from "@/types/task";

type TodoDetailModalProps = {
  // 表示対象のやること（紐づくお知らせ込み）。null のときは何も描画しない。
  todo: Todo | null;
  isOpen: boolean;
  onClose: () => void;
  // 「提出済みにする」押下時に呼ばれる。対象のやることのidを渡す。
  onSubmit: (todoId: number) => void;
  // 提出処理中か(二重送信を防ぐため)
  isSubmitting: boolean;
};

function TodoDetailModal({
  todo,
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
}: TodoDetailModalProps) {
  // 対象が無ければ描画しない（Modal 側も isOpen=false で閉じるが二重に防ぐ）。
  if (!todo) {
    return null;
  }

  // 期限アラート（超過/本日）と期限整形は共通ユーティリティで算出する。
  const { isAlert, flagText } = getTaskDueStatus(todo.dueAt);
  const dueLabel = formatTaskDue(todo.dueAt);

  return (
    <Modal
      isOpen={isOpen}
      title={todo.title}
      onClose={onClose}
      footer={
        <>
          {/* 元HTML .btn-modal-close */}
          <button
            type="button"
            onClick={onClose}
            className="border-border shrink-0 rounded-[6px] border bg-white px-[16px] py-[10px] text-[14px] font-semibold whitespace-nowrap sm:px-[26px] sm:text-[15px]"
          >
            閉じる
          </button>
          {/* 元HTML .btn-submit-task */}
          <button
            type="button"
            onClick={() => onSubmit(todo.id)}
            disabled={isSubmitting}
            className="bg-brand shrink-0 rounded-[6px] px-[16px] py-[10px] text-[14px] font-bold whitespace-nowrap text-white sm:px-[24px] sm:text-[15px]"
          >
            {isSubmitting ? "提出中..." : "提出済みにする"}
          </button>
        </>
      }
    >
      {/* メタ行: 所属グループ名のハッシュタグ + 所属先ラベル（元HTML .modal-meta-row） */}
      <div className="flex flex-wrap items-center gap-[8px]">
        <Hashtag label={todo.groupHashtag} category={todo.groupCategory} />
        <Link
          href={`/group/${todo.groupId}?notice=${todo.noticeId}`}
          className="text-brand ml-auto text-[13px] font-semibold whitespace-nowrap hover:underline"
        >
          お知らせを見る →
        </Link>
      </div>

      {/* 送信者行: ロールバッジ（ロール有時のみ） + 送信者名（元HTML .modal-sender-row） */}
      <div className="flex flex-wrap items-center gap-[8px] text-[15px]">
        {todo.senderRoleName && <RoleBadge role={todo.senderRoleName} />}
        <span className="font-bold">{todo.authorName}</span>
      </div>

      {/* 本文（元HTML .modal-body-text 相当。改行保持・折返し） */}
      <div className="text-body-text text-[15px] leading-[1.9] break-words whitespace-pre-line">
        {todo.body}
      </div>

      {/* タスクカード（元HTML #task-modal 内の .task-card）
          提出期限（超過/本日フラグ付き）＋必須/任意チップ＋提出フォームリンク */}
      <div className="bg-page border-border flex flex-col gap-[10px] rounded-[10px] border px-[18px] py-[16px]">
        {/* 提出期限 + 必須/任意（元HTML .task-card-row）。アラート時は赤・太字で強調。 */}
        <div className="flex flex-wrap items-center gap-[8px] text-[14px] text-[#6b7280]">
          <span
            className={
              isAlert ? "text-red flex items-center gap-[6px] font-bold" : ""
            }
          >
            {flagText && (
              <span className="bg-red rounded-[6px] px-[7px] py-[1px] text-[11px] font-extrabold text-white">
                {flagText}
              </span>
            )}
            提出期限: {dueLabel}
          </span>
          <RequiredChip required={todo.isRequired} />
        </div>

        {/* 提出フォームリンク（formUrl があるときのみ。無ければ案内文を出す / 元HTML 準拠） */}
        {todo.formUrl ? (
          <a
            href={todo.formUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand w-fit text-[14px] font-semibold underline"
          >
            提出フォームを開く →
          </a>
        ) : (
          <span className="text-muted text-[13px]">
            このタスクにはフォームリンクがありません（提出方法は本文をご確認ください）
          </span>
        )}
      </div>
    </Modal>
  );
}

export default TodoDetailModal;
