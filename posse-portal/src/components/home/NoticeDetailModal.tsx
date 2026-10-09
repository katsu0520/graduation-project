"use client";

// お知らせ詳細モーダル（最小実装）。
// 今 Issue では「クリックで開き、✕／閉じるで閉じる」ことだけを担う。
// 本文・送信者・タグ・添付・紐づくタスクなどの中身表示は次 Issue で実装する。
// 開閉は isOpen / onClose（Props）で制御する。

import Modal from "@/components/common/Modal";

type NoticeDetailModalProps = {
  isOpen: boolean;
  // header に出すタイトル。
  title: string;
  onClose: () => void;
};

function NoticeDetailModal({ isOpen, title, onClose }: NoticeDetailModalProps) {
  return (
    <Modal isOpen={isOpen} title={title} onClose={onClose}>
      {/* 中身は次 Issue で実装する。今は空のプレースホルダのみ。 */}
      <p className="text-muted text-[14px]">
        （お知らせの詳細は今後ここに表示されます）
      </p>
    </Modal>
  );
}

export default NoticeDetailModal;
