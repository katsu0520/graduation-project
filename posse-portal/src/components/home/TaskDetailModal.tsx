// タスク詳細モーダル。HTML版の #task-modal を再現。
"use client";

import ModalShell from "@/components/common/ModalShell";
import { linkify } from "@/components/common/linkify";
import AttachmentCard from "@/components/common/AttachmentCard";
import { RoleBadge, TagBadge } from "@/components/common/Badges";
import type { Task } from "@/components/home/types";

type TaskDetailModalProps = {
    task: Task;
    onClose: () => void;
    onSubmit: (id: string) => void;
};

function TaskDetailModal({ task, onClose, onSubmit }: TaskDetailModalProps) {
    return (
        <ModalShell
            title={task.name}
            onClose={onClose}
            footer={
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="cursor-pointer rounded-md border border-gray-200 bg-white px-[26px] py-2.5 text-[15px] font-semibold text-[#2b2b2b] hover:bg-[#f0f3f5]"
                    >
                        閉じる
                    </button>
                    <button
                        type="button"
                        onClick={() => onSubmit(task.id)}
                        className="cursor-pointer rounded-md border-none bg-[#0071bc] px-6 py-2.5 text-[15px] font-bold text-white hover:bg-[#005c99]"
                    >
                        提出済みにする
                    </button>
                </div>
            }
        >
            {/* メタ行（タグ + 所属先） */}
            <div className="flex flex-wrap items-center gap-2">
                <TagBadge tag={task.tag} variant={task.tagVariant} />
                <span className="text-[13px] text-gray-500">{task.scope}</span>
            </div>

            {/* 送信者行 */}
            <div className="flex flex-wrap items-center gap-2 text-[15px] text-[#2b2b2b]">
                <RoleBadge role={task.senderRole} />
                <span className="font-bold">{task.senderName}</span>
            </div>

            {/* 本文 */}
            <div className="text-[15px] leading-[1.9] break-words whitespace-pre-line text-[#2b2b2b]">
                {linkify(task.body)}
            </div>

            {/* 添付ファイル */}
            <AttachmentCard attachments={task.attachments} />

            {/* タスクカード（期限・必須・フォームリンク） */}
            <div className="flex flex-col gap-2.5 rounded-[10px] border border-gray-200 bg-[#f7f9fa] px-[18px] py-4">
                <div className="flex flex-wrap items-center gap-2 text-[15px] text-[#2b2b2b]">
                    <span>提出期限: {task.due}</span>
                    <span
                        className={`inline-flex rounded px-2 py-0.5 text-[12px] font-bold ${
                            task.required
                                ? "bg-[#fff0f0] text-[#ff5c5c]"
                                : "bg-[#f3f4f6] text-[#4b5563]"
                        }`}
                    >
                        {task.required ? "必須" : "任意"}
                    </span>
                </div>
                {task.formLink ? (
                    <a
                        href={task.formLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-fit text-[14px] font-semibold text-[#0071bc] underline"
                    >
                        提出フォームを開く →
                    </a>
                ) : (
                    <span className="text-[13px] text-gray-500">
                        このタスクにはフォームリンクがありません（提出方法は本文をご確認ください）
                    </span>
                )}
            </div>
        </ModalShell>
    );
}

export default TaskDetailModal;
