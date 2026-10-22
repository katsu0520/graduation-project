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
  // 「お知らせを見る →」押下時に呼ばれる。紐づくお知らせをグループ詳細で開くため、
  // noticeId と groupId の両方を渡す。
  onViewNotice: (noticeId: number, groupId: number) => void;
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

  // 本文（SP/PC 共通の中身）。提出ボタンは PC では本文末尾、SP ではシート下部に置く。
  const detailBody = (
    <>
      {/* 種別バッジ（元: .modal-kind-badge / 元SP .kind） */}
      <div className="text-brand inline-flex items-center gap-[7px] text-[15px] font-extrabold">
        <CheckBadgeIcon />
        <span>やること</span>
      </div>

      {/* 上段: ハッシュタグ + お知らせを見る（元: .modal-top-row） */}
      <div className="flex items-center justify-between gap-[12px]">
        <Hashtag label={todo.groupHashtag} category={todo.groupCategory} />
        <button
          type="button"
          onClick={() => onViewNotice(todo.noticeId, todo.groupId)}
          className="text-brand text-[13px] font-semibold whitespace-nowrap hover:underline"
        >
          お知らせを見る →
        </button>
      </div>

      {/* 大タイトル（元: .modal-big-title 27px/800 / 元SP .big-title 15px/700） */}
      <h2 className="text-brand-deep text-[15px] leading-[1.5] font-bold lg:text-[27px] lg:leading-[1.35] lg:font-extrabold">
        {todo.title}
      </h2>

      {/* 発信者行（元: .modal-sender-line） */}
      <div className="text-muted flex flex-wrap items-center gap-[8px] text-[12px] lg:text-[14px]">
        <SenderIcon />
        <span>発信者</span>
        {todo.senderRoleName && <RoleBadge role={todo.senderRoleName} />}
        <span className="text-text font-bold">{todo.authorName}</span>
      </div>

      {/* 区切り線（元: .modal-divider） */}
      <hr className="border-border my-[2px] border-t" />

      {/* 本文（元: .modal-body-text / 元SP .body-text 改行保持・折返し） */}
      <div className="text-body-text text-[13px] leading-[1.75] break-words whitespace-pre-line lg:text-[15px] lg:leading-[1.9]">
        {todo.body}
      </div>

      {/* タスク情報（元: .task-plain-row / 元SP .taskbox） */}
      <div className="border-border flex flex-col gap-[8px] rounded-[12px] border bg-[var(--color-mist)] p-[12px] lg:gap-[10px] lg:border-0 lg:bg-transparent lg:p-0">
        <span className="text-muted text-[12px] font-bold lg:hidden">
          提出について
        </span>
        {/* 必須/任意 + 提出期限（元: .task-info-row1 / 元SP .due-line） */}
        <div className="flex flex-wrap items-center gap-[8px] text-[12px] text-muted lg:text-[13.5px]">
          <RequiredChip required={todo.isRequired} />
          <span>提出期限</span>
          <span className={`font-bold ${dueColorClass}`}>{dueLabel}</span>
        </div>

        {/* 提出フォームリンク（任意）。元SP の提出フォームボタン相当。 */}
        {todo.formUrl && (
          <a
            href={todo.formUrl}
            target="_blank"
            rel="noopener"
            className="border-sky-blue text-brand inline-flex h-[36px] items-center justify-center rounded-[8px] border bg-white px-[14px] text-[13px] font-bold"
          >
            提出フォームを開く →
          </a>
        )}

        {/* PC のみ: 提出ボタン/提出済みラベルを本文内フッターに表示。
            SP はシート下部（.sheet-foot）に出すため、ここでは出さない。 */}
        <div className="hidden flex-wrap items-center justify-end gap-[12px] lg:flex">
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
    </>
  );

  return (
    <>
      {/* ===== SP（lg 未満）: ボトムシート（元SP HTML .sheet-wrap / .sheet） ===== */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-end lg:hidden"
          style={{ background: "rgba(15,25,45,0.55)" }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <div className="relative mx-auto flex max-h-[92dvh] w-full max-w-[560px] flex-col rounded-t-[16px] bg-white">
            {/* つまみ（元SP .sheet::before） */}
            <span className="absolute top-[6px] left-1/2 -ml-[18px] h-[4px] w-[36px] rounded-[2px] bg-[#D5E2EC]" />

            {/* ヘッダー（元SP .sheet-head） */}
            <div className="border-border flex shrink-0 items-center justify-between border-b py-[12px] pr-[6px] pl-[16px]">
              <span className="text-text inline-flex items-center gap-[7px] text-[15px] font-bold">
                <span className="text-brand">
                  <CheckBadgeIcon />
                </span>
                やること
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="閉じる"
                className="text-brand-deep flex h-[44px] w-[44px] items-center justify-center rounded-[12px]"
              >
                <svg
                  viewBox="0 0 24 24"
                  width={22}
                  height={22}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            {/* 本文（スクロール）（元SP .sheet-body） */}
            <div className="flex min-h-0 flex-col gap-[10px] overflow-y-auto px-[16px] pt-[12px] pb-[18px]">
              {detailBody}
            </div>

            {/* フッター（元SP .sheet-foot）: 提出ボタン or 提出済みラベル */}
            <div className="border-border shrink-0 border-t bg-white px-[16px] py-[10px]">
              {todo.submitted ? (
                <div className="text-green flex h-[40px] items-center justify-center gap-[6px] text-[13px] font-bold">
                  <span className="h-[16px] w-[16px]">
                    <CheckBadgeIcon />
                  </span>
                  提出済みです
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onSubmit(todo.id)}
                  disabled={isSubmitting}
                  className="bg-brand active:bg-ocean flex h-[40px] w-full items-center justify-center gap-[6px] rounded-[8px] text-[13px] font-bold text-white"
                >
                  <span className="h-[16px] w-[16px]">
                    <CheckBadgeIcon />
                  </span>
                  {isSubmitting ? "提出中..." : "提出済みにする"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===== PC（lg 以上）: 中央ダイアログ（共通 Modal） ===== */}
      <div className="hidden lg:block">
        <Modal isOpen={isOpen} title="" onClose={onClose}>
          {detailBody}
        </Modal>
      </div>
    </>
  );
}

export default TodoListDetailModal;
