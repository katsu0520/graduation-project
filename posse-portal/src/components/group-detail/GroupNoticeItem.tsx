"use client";

import { useState } from "react";
import {
  formatRelativeDateTime,
  formatAbsoluteDateTime,
} from "@/lib/formatDate";
import CommentSection from "./CommentSection";
import { noticeCommentsData } from "./commentData";
import type { NoticeWithTask } from "@/types/notice";

const tagColorClass: Record<number, string> = {
  1: "bg-[#e6f4fb] text-[#0b6b8a]",
  2: "bg-[#eaf7ee] text-[#2e7d32]",
  3: "bg-[#f3f4f6] text-[#4b5563]",
  4: "bg-[#fee2e2] text-[#b91c1c]",
  5: "bg-[#ede9fe] text-[#6d28d9]",
};

type GroupNoticeItemProps = {
  notice: NoticeWithTask;
};

function GroupNoticeItem({ notice }: GroupNoticeItemProps) {
  const [isOpen, setIsOpen] = useState(false);
  const comments = noticeCommentsData[notice.id] ?? [];

  return (
    <div className="border-b border-[#e5e8ea] last:border-b-0">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center gap-3 py-3.5 text-left"
      >
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <span
            className={`inline-flex shrink-0 rounded px-2 py-0.5 text-[13px] font-medium whitespace-nowrap ${tagColorClass[notice.groupId]}`}
          >
            {notice.groupName}
          </span>
          <span className="truncate text-base font-semibold text-[#2b2b2b]">
            {notice.title}
          </span>
        </div>
        <span className="shrink-0 text-[13px] whitespace-nowrap text-[#8a8a8a]">
          {formatRelativeDateTime(notice.publishedAt)}
        </span>
        <span
          className={`flex size-6 shrink-0 items-center justify-center rounded-md border text-[15px] font-bold text-[#0071bc] ${
            isOpen
              ? "border-[#0071bc] bg-[#e5f2fa]"
              : "border-[#d7dbe0] bg-white"
          }`}
          aria-hidden="true"
        >
          {isOpen ? "−" : "+"}
        </span>
      </button>

      {/* 詳細 */}
      {isOpen && (
        <div className="flex flex-col gap-3.5 pb-5">
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#2b2b2b]">
            <span className="font-bold text-[#075985]">
              {notice.authorRole}
            </span>
            <span className="font-bold">{notice.authorName}</span>
          </div>

          <p className="text-[15px] leading-[1.8] whitespace-pre-line text-[#2b2b2b]">
            {notice.body}
          </p>

          {notice.task && (
            <div className="flex flex-col gap-2 rounded-[10px] border border-[#e5e8ea] bg-[#f7f9fa] px-4 py-3.5">
              <div className="flex items-center gap-2">
                <span>📋</span>
                <span className="text-[13px] font-bold text-[#8a8a8a]">
                  添付タスク
                </span>
              </div>
              <div className="text-base font-bold text-[#2b2b2b]">
                {notice.task.title}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm text-[#6b7280]">
                <span>
                  提出期限: {formatAbsoluteDateTime(notice.task.dueAt)}
                </span>
                <span
                  className={`inline-flex rounded px-2 py-0.5 text-xs font-bold ${
                    notice.task.isRequired
                      ? "bg-[#fff0f0] text-[#ff5c5c]"
                      : "bg-[#f3f4f6] text-[#4b5563]"
                  }`}
                >
                  {notice.task.isRequired ? "必須" : "任意"}
                </span>
              </div>
              {notice.task.formUrl && (
                <a
                  href={notice.task.formUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-fit text-sm font-semibold text-[#0071bc] underline"
                >
                  提出フォームを開く →
                </a>
              )}
            </div>
          )}

          <CommentSection initialComments={comments} />
        </div>
      )}
    </div>
  );
}

export default GroupNoticeItem;
