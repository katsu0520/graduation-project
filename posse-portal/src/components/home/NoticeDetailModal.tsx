// お知らせ詳細モーダル。HTML版の #notice-modal を再現。
"use client";

import ModalShell from "@/components/common/ModalShell";
import { linkify } from "@/components/common/linkify";
import AttachmentCard from "@/components/common/AttachmentCard";
import { RoleBadge, TagBadge } from "@/components/common/Badges";
import type { Notice } from "@/components/home/types";

type NoticeDetailModalProps = {
    notice: Notice;
    onClose: () => void;
};

function NoticeDetailModal({ notice, onClose }: NoticeDetailModalProps) {
    return (
        <ModalShell
            title={notice.title}
            onClose={onClose}
            footer={
                <button
                    type="button"
                    onClick={onClose}
                    className="cursor-pointer rounded-md border border-gray-200 bg-white px-[26px] py-2.5 text-[15px] font-semibold text-[#2b2b2b] hover:bg-[#f0f3f5]"
                >
                    閉じる
                </button>
            }
        >
            {/* メタ行（タグ + 所属先） */}
            <div className="flex flex-wrap items-center gap-2">
                <TagBadge tag={notice.tag} variant={notice.tagVariant} />
                <span className="text-[13px] text-gray-500">{notice.scope}</span>
            </div>

            {/* 送信者行 */}
            <div className="flex flex-wrap items-center gap-2 text-[15px] text-[#2b2b2b]">
                <RoleBadge role={notice.senderRole} />
                <span className="font-bold">{notice.senderName}</span>
                <span className="text-[13px] text-gray-400">
                    {notice.time} に受信
                </span>
            </div>

            {/* 本文 */}
            <div className="text-[15px] leading-[1.9] break-words whitespace-pre-line text-[#2b2b2b]">
                {linkify(notice.body)}
            </div>

            {/* 添付ファイル */}
            <AttachmentCard attachments={notice.attachments} />

            {/* 添付タスク */}
            {notice.task && (
                <div className="flex flex-col gap-2.5 rounded-[10px] border border-gray-200 bg-[#f7f9fa] px-[18px] py-4">
                    <div className="flex items-center gap-2">
                        <span className="text-base">📋</span>
                        <span className="text-[13px] font-bold text-gray-400">
                            添付タスク
                        </span>
                    </div>
                    <div className="text-[17px] font-bold text-[#2b2b2b]">
                        {notice.task.name}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[14px] text-gray-500">
                        <span>提出期限: {notice.task.due}</span>
                        <span
                            className={`inline-flex rounded px-2 py-0.5 text-[12px] font-bold ${
                                notice.task.required
                                    ? "bg-[#fff0f0] text-[#ff5c5c]"
                                    : "bg-[#f3f4f6] text-[#4b5563]"
                            }`}
                        >
                            {notice.task.required ? "必須" : "任意"}
                        </span>
                    </div>
                    {notice.task.formLink && (
                        <a
                            href={notice.task.formLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-fit text-[14px] font-semibold text-[#0071bc] underline"
                        >
                            提出フォームを開く →
                        </a>
                    )}
                    <div className="flex justify-end">
                        <button
                            type="button"
                            className="cursor-pointer rounded-md border-none bg-[#0071bc] px-[18px] py-2 text-[14px] font-bold text-white hover:bg-[#005c99]"
                        >
                            タスク一覧で見る
                        </button>
                    </div>
                </div>
            )}
        </ModalShell>
    );
}

export default NoticeDetailModal;
