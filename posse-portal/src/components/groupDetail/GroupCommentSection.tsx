"use client";

// グループ詳細 お知らせの「コメント」欄（元HTML .comment-section / commentSectionHTML()）。
// お知らせ詳細の末尾に表示する。D5 の責務:
//   - コメント欄の開閉（開くと新着コメントを確認済みにして赤バッジを消す）
//   - コメント一覧（親コメント + 返信）: ロールバッジ・投稿者名・本文
//   - いいねのトグル（数の増減・ハイライト）
//   - 返信ボックスの開閉と返信投稿
//   - コメントの投稿
//   - コメント件数と新着（未確認）バッジ
//
// 状態（コメント配列・開閉）は親（GroupDetailPage）が保持し、本コンポーネントは表示と
// 入力イベントの中継のみ行う（DOM 直接操作はしない）。

import { useState } from "react";
import RoleBadge from "@/components/common/RoleBadge";
import {
  commentTotalCount,
  unseenCommentCount,
  type GroupComment,
  type GroupNotice,
} from "@/lib/dummy/groupDetail.data";

// シェブロン（開閉トグル。元HTML ICON.chevron）。
function ChevronIcon() {
  return (
    <svg
      className="h-[14px] w-[14px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

// 吹き出しアイコン（コメント見出し。元HTML ICON.comment。16px）。
function CommentIcon() {
  return (
    <svg
      className="text-muted h-[16px] w-[16px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
    </svg>
  );
}

// いいねアイコン（元HTML ICON.like。15px）。liked のとき塗りを薄く入れる。
function LikeIcon({ liked }: { liked: boolean }) {
  return (
    <svg
      className="h-[15px] w-[15px]"
      viewBox="0 0 24 24"
      fill={liked ? "currentColor" : "none"}
      fillOpacity={liked ? 0.2 : undefined}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 10v12" />
      <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
    </svg>
  );
}

// コメント 1 件（親 or 返信）の表示。返信には返信ボタン/返信ボックスを出さない。
function CommentItem({
  comment,
  isReply,
  onLike,
  onReply,
}: {
  comment: GroupComment;
  isReply: boolean;
  onLike: (commentId: string) => void;
  onReply: (parentId: string, text: string) => void;
}) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");

  const submitReply = () => {
    const text = replyText.trim();
    if (!text) return;
    onReply(comment.id, text);
    setReplyText("");
    setReplyOpen(false);
  };

  return (
    <div className="bg-page border-border flex flex-col gap-[6px] rounded-[12px] border px-[14px] py-[10px]">
      {/* 投稿者行: ロールバッジ（あれば） + 名前 */}
      <div className="flex flex-wrap items-center gap-[8px]">
        {comment.role && <RoleBadge role={comment.role.role} />}
        <span className="text-text text-[13.5px] font-bold">{comment.name}</span>
      </div>
      {/* 本文 */}
      <div className="text-body-text text-[14px] leading-[1.6] break-words whitespace-pre-line">
        {comment.text}
      </div>
      {/* アクション: いいね / 返信（返信には返信ボタン無し） */}
      <div className="flex items-center gap-[16px]">
        <button
          type="button"
          onClick={() => onLike(comment.id)}
          className={`inline-flex items-center gap-[5px] text-[13px] font-bold hover:underline ${
            comment.liked ? "text-brand" : "text-muted"
          }`}
        >
          <LikeIcon liked={comment.liked} />
          {comment.likes}
        </button>
        {!isReply && (
          <button
            type="button"
            onClick={() => setReplyOpen((v) => !v)}
            className="text-brand text-[13px] font-bold hover:underline"
          >
            返信する
          </button>
        )}
      </div>
      {/* 返信ボックス（親コメントのみ） */}
      {!isReply && replyOpen && (
        <div className="mt-[4px] flex gap-[8px]">
          <input
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submitReply();
            }}
            placeholder="返信を入力..."
            className="border-border text-text focus:border-brand h-[38px] min-w-0 flex-1 rounded-[10px] border bg-white px-[14px] text-[14px] focus:ring-2 focus:ring-[rgba(22,131,216,0.12)] focus:outline-none"
          />
          <button
            type="button"
            onClick={submitReply}
            className="bg-brand hover:bg-ocean shrink-0 rounded-[10px] px-[18px] text-[13.5px] font-bold text-white"
          >
            送信
          </button>
        </div>
      )}
    </div>
  );
}

type GroupCommentSectionProps = {
  notice: GroupNotice;
  // コメント欄が開いているか。
  open: boolean;
  // 開閉トグル（開いたら親が未確認コメントを seen=true にする）。
  onToggle: (noticeId: string) => void;
  // いいねトグル。
  onLike: (noticeId: string, commentId: string) => void;
  // 返信投稿。
  onReply: (noticeId: string, parentId: string, text: string) => void;
  // コメント投稿。
  onPost: (noticeId: string, text: string) => void;
};

function GroupCommentSection({
  notice,
  open,
  onToggle,
  onLike,
  onReply,
  onPost,
}: GroupCommentSectionProps) {
  const [commentText, setCommentText] = useState("");
  const total = commentTotalCount(notice);
  const unseen = unseenCommentCount(notice);

  const submitComment = () => {
    const text = commentText.trim();
    if (!text) return;
    onPost(notice.id, text);
    setCommentText("");
  };

  return (
    <div className="border-border flex flex-col gap-[12px] border-t pt-[14px]">
      {/* 見出しトグル: 吹き出し + 「コメント（N）」 + 新着バッジ + シェブロン */}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => onToggle(notice.id)}
        className="text-body-text flex w-full items-center gap-[8px] text-left text-[14px] font-bold"
      >
        <CommentIcon />
        <span>コメント（{total}）</span>
        {unseen > 0 && (
          <span className="text-red inline-flex items-center rounded-[999px] bg-[#FFF0F1] px-[8px] py-[1px] text-[11.5px] font-bold">
            新着 {unseen}
          </span>
        )}
        <span
          className={`border-border text-brand ml-auto flex h-[26px] w-[26px] items-center justify-center rounded-[8px] border bg-white ${
            open ? "" : ""
          }`}
        >
          <span className={open ? "rotate-180 transition" : "transition"}>
            <ChevronIcon />
          </span>
        </span>
      </button>

      {/* 本体（開いているときのみ） */}
      {open && (
        <div className="flex flex-col gap-[10px]">
          {/* コメント一覧（親 + 返信） */}
          <div className="flex flex-col gap-[10px]">
            {notice.comments.map((c) => (
              <div key={c.id} className="flex flex-col gap-[8px]">
                <CommentItem
                  comment={c}
                  isReply={false}
                  onLike={(cid) => onLike(notice.id, cid)}
                  onReply={(pid, text) => onReply(notice.id, pid, text)}
                />
                {c.replies.length > 0 && (
                  <div className="border-sky-blue ml-[18px] flex flex-col gap-[8px] border-l-2 pl-[12px]">
                    {c.replies.map((r) => (
                      <CommentItem
                        key={r.id}
                        comment={r}
                        isReply
                        onLike={(cid) => onLike(notice.id, cid)}
                        onReply={() => {}}
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* コメント入力 */}
          <div className="flex gap-[8px]">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submitComment();
              }}
              placeholder="コメントを入力..."
              className="border-border text-text focus:border-brand h-[38px] min-w-0 flex-1 rounded-[10px] border bg-white px-[14px] text-[14px] focus:ring-2 focus:ring-[rgba(22,131,216,0.12)] focus:outline-none"
            />
            <button
              type="button"
              onClick={submitComment}
              className="bg-brand hover:bg-ocean shrink-0 rounded-[10px] px-[18px] text-[13.5px] font-bold text-white"
            >
              送信
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default GroupCommentSection;
