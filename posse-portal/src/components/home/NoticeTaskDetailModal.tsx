"user client";

import Modal from "../common/Modal";
import {
  formatRelativeDateTime,
  formatAbsoluteDateTime,
} from "@/lib/formatDate";
import type { Notice } from "@/types/notice";
import type { Task } from "@/types/task";

const tagColorClass: Record<number, string> = {
  1: "bg-[#e6f4fb] text-[#0b6b8a]",
  2: "bg-[#eaf7ee] text-[#2e7d32]",
  3: "bg-[#f3f4f6] text-[#4b5563]",
  4: "bg-[#fee2e2] text-[#b91c1c]",
  5: "bg-[#ede9fe] text-[#6d28d9]",
};

type NoticeTaskDetailModalProps = {
  title: string;
  notice: Notice;
  task: Task | null;
  onClose: () => void;
  submitLavel?: string;
  onSubmit?: () => void;
};

function NoticeTaskDetailModal({
  title,
  notice,
  task,
  onClose,
  submitLavel,
  onSubmit,
}: NoticeTaskDetailModalProps) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      submitLabel={submitLavel}
      onSubmit={onSubmit}
    >
      <span>#{notice.groupName}</span>
      <div>
        <span>{notice.authorRole}</span>
        <span>{notice.authorName}</span>
        <span>{formatRelativeDateTime(notice.publishedAt)}に受信</span>
      </div>

      <p>{notice.body}</p>

      {task && (
        <div>
          <div>
            <span>提出期限: {formatAbsoluteDateTime(task.dueAt)}</span>
            {task.isRequired ? <span>必須</span> : <span>任意</span>}
          </div>

          {task.formUrl ? (
            <a href="">提出フォーム開く→</a>
          ) : (
            <p>
              このタスクにはフォームリンクがありません(提出方法は本文をご確認ください)
            </p>
          )}
        </div>
      )}
    </Modal>
  );
}

export default NoticeTaskDetailModal;
