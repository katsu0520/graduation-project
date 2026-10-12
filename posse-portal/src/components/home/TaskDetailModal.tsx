"use client";

// タスク詳細モーダル（最小実装）。
// 今 Issue では「クリックで開き、✕／閉じるで閉じる」ことだけを担う。
// 提出期限・必須/任意・提出フォーム・提出済み処理などの中身は次 Issue で実装する。
// 開閉は isOpen / onClose（Props）で制御する。

import Modal from "@/components/common/Modal";

type TaskDetailModalProps = {
  isOpen: boolean;
  // header に出すタイトル。
  title: string;
  onClose: () => void;
};

function TaskDetailModal({ isOpen, title, onClose }: TaskDetailModalProps) {
  return (
    <Modal isOpen={isOpen} title={title} onClose={onClose}>
      {/* 中身は次 Issue で実装する。今は空のプレースホルダのみ。 */}
      <p className="text-muted text-[14px]">
        （タスクの詳細は今後ここに表示されます）
      </p>
    </Modal>
  );
}

export default TaskDetailModal;
