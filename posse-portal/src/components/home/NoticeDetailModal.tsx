"use client";

// お知らせ詳細モーダル。
// 共通 Modal の中に、お知らせの詳細を元HTML お知らせモーダルと同じ順序で並べる。
//   メタ行（Hashtag=グループ名 + 受信時刻）
//   送信者行（RoleBadge + 送信者名）
//   本文（素テキスト。改行は保持。URL リンク化は今は行わない）
//   添付ファイル（AttachmentList：あるときのみ）
//   紐づくタスクカード（AttachedTaskCard：task があるときのみ）
// footer は「閉じる」ボタンのみ（元HTML .btn-modal-close）。
// 開閉は isOpen / onClose（Props）で制御する。

import Modal from "@/components/common/Modal";
import Hashtag from "@/components/common/Hashtag";
import RoleBadge from "@/components/common/RoleBadge";
import AttachmentList from "@/components/common/AttachmentList";
import AttachedTaskCard from "@/components/common/AttachedTaskCard";
import { formatRelativeDateTime } from "@/lib/formatDate";
import { formatTaskDue } from "@/lib/taskStatus";

type NoticeDetailModalProps = {
  // 表示対象のお知らせ（紐づくタスク込み）。null のときは何も出さない。
  isOpen: boolean;
  title: string;
  onClose: () => void;
};

function NoticeDetailModal({
  isOpen,
  title,
  onClose
}: NoticeDetailModalProps) {
  // 対象が無ければ描画しない（Modal 側も isOpen=false で閉じるが二重に防ぐ）。
  // if (!notice) {
  //   return null;
  // }

  // // 受信時刻は displayTime があればそれを、無ければ publishedAt から算出する。
  // const receivedLabel =
  //   notice.displayTime ?? formatRelativeDateTime(notice.publishedAt);

  return (
    // <Modal
    //   isOpen={isOpen}
    //   title={notice.title}
    //   onClose={onClose}
    //   footer={
    //     <button
    //       type="button"
    //       onClick={onClose}
    //       className="border-border rounded-[6px] border bg-white px-[26px] py-[10px] text-[15px] font-semibold"
    //     >
    //       閉じる
    //     </button>
    //   }
    // >
    //   {/* メタ行: グループ名のハッシュタグ + 受信時刻（元HTML .modal-meta-row / gap:8px / flex-wrap） */}
    //   <div className="flex flex-wrap items-center gap-[8px]">
    //     <Hashtag label={notice.groupName} />
    //     <span className="text-muted text-[13px]">{receivedLabel} に受信</span>
    //   </div>

    //   {/* 送信者行: ロールバッジ（ロール有時のみ） + 送信者名（元HTML .modal-sender-row / font-size:15px / gap:8px） */}
    //   <div className="flex flex-wrap items-center gap-[8px] text-[15px]">
    //     {notice.authorRole && <RoleBadge role={notice.authorRole} />}
    //     <span className="font-bold">{notice.authorName}</span>
    //   </div>

    //   {/* 本文（元HTML .modal-body-text 相当。改行保持・折返し。リンク化は今は行わない） */}
    //   <div className="text-body-text text-[15px] leading-[1.9] break-words whitespace-pre-line">
    //     {notice.body}
    //   </div>

    //   {/* 添付ファイル（あるときのみ。AttachmentList 側で空なら null） */}
    //   <AttachmentList attachments={notice.attachments ?? []} />

    //   {/* 紐づくタスクカード（task があるときのみ） */}
    //   {notice.task && (
    //     <AttachedTaskCard
    //       name={notice.task.title}
    //       due={formatTaskDue(notice.task.dueAt)}
    //       required={notice.task.isRequired}
    //       formUrl={notice.task.formUrl}
    //       onGoToTask={onGoToTask}
    //     />
    //   )}
    // </Modal>
      <Modal isOpen={isOpen} title={title} onClose={onClose}>
        {/* 中身は次 Issue で実装する。今は空のプレースホルダのみ。 */}
        <p className="text-muted text-[14px]">
          （お知らせの詳細は今後ここに表示されます）
        </p>
      </Modal>
  );
}

export default NoticeDetailModal;
