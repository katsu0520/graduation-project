"use client";

// お知らせ詳細モーダル。
// 共通 Modal の中に、お知らせの詳細を元HTML お知らせモーダルと同じ順序で並べる。
//   メタ行（Hashtag=グループ名 + 受信時刻）
//   送信者行（RoleBadge（全ロール） + 送信者名）
//   本文（素テキスト。改行は保持。URL リンク化は今は行わない）
//   添付ファイル（AttachmentList：あるときのみ）
// footer は「閉じる」ボタン（元HTML .btn-modal-close）と、onConfirmRead が渡されたときだけ「既読」ボタン。
// 開閉は isOpen / onClose（Props）で制御する。詳細は親がクリック時に取得して渡す。

import Link from "next/link";
import Modal from "@/components/common/Modal";
import Hashtag from "@/components/common/Hashtag";
import RoleBadge from "@/components/common/RoleBadge";
import AttachmentList from "@/components/common/AttachmentList";
import AttachedTaskCard from "@/components/common/AttachedTaskCard";
import { formatRelativeDateTime } from "@/lib/formatDate";
import { formatTaskDue } from "@/lib/taskStatus";
import { NoticeDetail } from "@/types/notice";

type NoticeDetailModalProps = {
  isOpen: boolean;
  // 取得したお知らせの詳細。取得中・取得失敗時は null。
  notice: NoticeDetail | null;
  onClose: () => void;
  // 渡されたときだけ「既読」ボタンを表示する。
  onConfirmRead?: (noticeId: number) => void;
  // 既読の保存中か。
  isConfirming?: boolean;
};

function NoticeDetailModal({
  isOpen,
  notice,
  onClose,
  onConfirmRead,
  isConfirming = false,
}: NoticeDetailModalProps) {
  // 本文（SP/PC 共通の中身）。
  const detailBody = notice && (
    <>
      {/* メタ行: グループ名のハッシュタグ + 受信時刻（元HTML .modal-meta-row / gap:8px / flex-wrap） */}
      <div className="flex flex-wrap items-center gap-[8px]">
        <Hashtag
          label={notice.groupHashtag ?? "個人宛"}
          category={notice.groupCategory}
        />
        <span className="text-muted text-[12px] lg:text-[13px]">
          {formatRelativeDateTime(notice.publishedAt)} に受信
        </span>
        {notice.groupId !== null && (
          <Link
            href={`/group/${notice.groupId}?notice=${notice.id}`}
            className="text-brand ml-auto text-[13px] font-semibold whitespace-nowrap hover:underline"
          >
            グループで見る →
          </Link>
        )}
      </div>

      {/* 送信者行: ロールバッジ（ロール有時のみ） + 送信者名 */}
      <div className="flex flex-wrap items-center gap-[8px] text-[13px] lg:text-[15px]">
        {notice.senderRoleName && <RoleBadge role={notice.senderRoleName} />}
        <span className="font-bold">{notice.authorName}</span>
      </div>

      {/* 本文（改行保持・折返し） */}
      <div className="text-body-text text-[13px] leading-[1.75] break-words whitespace-pre-line lg:text-[15px] lg:leading-[1.9]">
        {notice.body}
      </div>

      {/* 添付ファイル（あるときのみ。AttachmentList 側で空なら null） */}
      <AttachmentList attachments={notice.attachments} />

      {/* 紐づくタスクカード（task があるときのみ） */}
      {notice.tasks.map((task) => (
        <AttachedTaskCard
          key={task.id}
          name={task.title}
          due={formatTaskDue(task.dueAt)}
          required={task.isRequired}
          formUrl={task.formUrl}
        />
      ))}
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

            {/* ヘッダー（元SP .sheet-head: 種別「お知らせ」+ 閉じる） */}
            <div className="border-border flex shrink-0 items-center justify-between border-b py-[12px] pr-[6px] pl-[16px]">
              <span className="text-text inline-flex items-center gap-[7px] text-[15px] font-bold">
                <svg
                  className="text-brand h-[20px] w-[20px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M10.268 21a2 2 0 0 0 3.464 0" />
                  <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
                </svg>
                お知らせ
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

            {/* 本文（スクロール）（元SP .sheet-body）。題名はここに大きく出す。 */}
            <div className="flex min-h-0 flex-col gap-[10px] overflow-y-auto px-[16px] pt-[12px] pb-[18px]">
              <h2 className="text-text text-[15px] leading-[1.5] font-bold">
                {notice?.title}
              </h2>
              {detailBody}
            </div>

            {/* フッター（元SP .sheet-foot）: 未読のときだけ「読みました」 */}
            {notice && onConfirmRead && (
              <div className="border-border shrink-0 border-t bg-white px-[16px] py-[10px]">
                <button
                  type="button"
                  onClick={() => onConfirmRead(notice.id)}
                  disabled={isConfirming}
                  className="bg-brand active:bg-ocean flex h-[40px] w-full items-center justify-center gap-[6px] rounded-[8px] text-[13px] font-bold text-white"
                >
                  <svg
                    className="h-[16px] w-[16px]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  {isConfirming ? "保存中..." : "読みました"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== PC（lg 以上）: 中央ダイアログ（共通 Modal） ===== */}
      <div className="hidden lg:block">
        <Modal
          isOpen={isOpen}
          title={notice?.title ?? ""}
          onClose={onClose}
          footer={
            <>
              <button
                type="button"
                onClick={onClose}
                className="border-border rounded-[6px] border bg-white px-[26px] py-[10px] text-[15px] font-semibold"
              >
                閉じる
              </button>
              {/* 詳細を表示できていて、既読化の処理が渡されたときだけ表示 */}
              {notice && onConfirmRead && (
                <button
                  type="button"
                  onClick={() => onConfirmRead(notice.id)}
                  disabled={isConfirming}
                  className="bg-brand ml-[12px] rounded-[6px] px-[24px] py-[10px] text-[15px] font-bold text-white"
                >
                  {isConfirming ? "保存中..." : "既読"}
                </button>
              )}
            </>
          }
        >
          {detailBody}
        </Modal>
      </div>
    </>
  );
}

export default NoticeDetailModal;
