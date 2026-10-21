"use client";

// お知らせ詳細モーダル。
// 共通 Modal の中に、お知らせの詳細を元HTML お知らせモーダルと同じ順序で並べる。
//   メタ行（Hashtag=グループ名 + 受信時刻）
//   送信者行（RoleBadge（全ロール） + 送信者名）
//   本文（素テキスト。改行は保持。URL リンク化は今は行わない）
//   添付ファイル（AttachmentList：あるときのみ）
// footer は「閉じる」ボタン（元HTML .btn-modal-close）と、onConfirmRead が渡されたときだけ「既読」ボタン。
// 開閉は isOpen / onClose（Props）で制御する。詳細は親がクリック時に取得して渡す。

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
  // 詳細を取得中か。
  isLoading: boolean;
  onClose: () => void;
  // 渡されたときだけ「既読」ボタンを表示する。
  onConfirmRead?: (noticeId: number) => void;
  // 既読の保存中か。
  isConfirming?: boolean;
};

function NoticeDetailModal({
  isOpen,
  notice,
  isLoading,
  onClose,
  onConfirmRead,
  isConfirming = false,
}: NoticeDetailModalProps) {
  return (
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
      {isLoading ? (
        <p className="text-muted text-[14px]">読み込み中...</p>
      ) : !notice ? (
        <p className="text-muted text-[14px]">お知らせを表示できませんでした</p>
      ) : (
        <>
          {/* メタ行: グループ名のハッシュタグ + 受信時刻（元HTML .modal-meta-row / gap:8px / flex-wrap） */}
          <div className="flex flex-wrap items-center gap-[8px]">
            <Hashtag
              label={notice.groupHashtag ?? "個人宛"}
              category={notice.groupCategory}
            />
            <span className="text-muted text-[13px]">
              {formatRelativeDateTime(notice.publishedAt)} に受信
            </span>
          </div>

          {/* 送信者行: ロールバッジ（ロール有時のみ） + 送信者名（元HTML .modal-sender-row / font-size:15px / gap:8px） */}
          <div className="flex flex-wrap items-center gap-[8px] text-[15px]">
            {notice.senderRoleName && (
              <RoleBadge role={notice.senderRoleName} />
            )}
            <span className="font-bold">{notice.authorName}</span>
          </div>

          {/* 本文（元HTML .modal-body-text 相当。改行保持・折返し。リンク化は今は行わない） */}
          <div className="text-body-text text-[15px] leading-[1.9] break-words whitespace-pre-line">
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
      )}
    </Modal>
  );
}

export default NoticeDetailModal;
