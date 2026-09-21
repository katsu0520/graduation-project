"use client";

import { useState } from "react";
import type { NoticeComment, NoticeReply } from "./commentTypes";

const CURRENT_USER_NAME = "③4.0期生佐藤大介";
const CURRENT_USER_ROLE = "サバリ";

type CommentSectionProps = {
  initialComments: NoticeComment[];
};

let commentIdCounter = 1000;

function CommentSection({ initialComments }: CommentSectionProps) {
  const [comments, setComments] = useState<NoticeComment[]>(initialComments);
  const [commentInput, setCommentInput] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyInput, setReplyInput] = useState("");

  const total = comments.reduce((sum, c) => sum + 1 + c.replies.length, 0);

  const toggleLike = (id: string) => {
    setComments((prev) =>
      prev.map((c) => {
        if (c.id === id) return applyLike(c);
        return {
          ...c,
          replies: c.replies.map((r) => (r.id === id ? applyLike(r) : r)),
        };
      }),
    );
  };

  const postComment = () => {
    const text = commentInput.trim();
    if (!text) return;
    commentIdCounter += 1;
    setComments((prev) => [
      ...prev,
      {
        id: `c${commentIdCounter}`,
        authorName: CURRENT_USER_NAME,
        authorRole: CURRENT_USER_ROLE,
        text,
        likes: 0,
        likedByMe: false,
        replies: [],
      },
    ]);
    setCommentInput("");
  };

  const postReply = (commentId: string) => {
    const text = replyInput.trim();
    if (!text) return;
    commentIdCounter += 1;
    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId
          ? {
              ...c,
              replies: [
                ...c.replies,
                {
                  id: `c${commentIdCounter}`,
                  authorName: CURRENT_USER_NAME,
                  authorRole: CURRENT_USER_ROLE,
                  text,
                  likes: 0,
                  likedByMe: false,
                },
              ],
            }
          : c,
      ),
    );
    setReplyInput("");
    setReplyingTo(null);
  };

  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-[13px] font-bold text-[#8a8a8a]">
        💬 コメント（{total}）
      </span>

      <div className="flex flex-col gap-2.5">
        {comments.map((comment) => (
          <div key={comment.id} className="flex flex-col gap-2.5">
            <CommentBubble
              comment={comment}
              onLike={() => toggleLike(comment.id)}
              onReply={() =>
                setReplyingTo((prev) =>
                  prev === comment.id ? null : comment.id,
                )
              }
            />

            {comment.replies.length > 0 && (
              <div className="ml-4 flex flex-col gap-2 border-l-2 border-[#e5e8ea] pl-3">
                {comment.replies.map((reply) => (
                  <CommentBubble
                    key={reply.id}
                    comment={reply}
                    isReply
                    onLike={() => toggleLike(reply.id)}
                  />
                ))}
              </div>
            )}

            {replyingTo === comment.id && (
              <div className="mt-1 ml-4 flex gap-2">
                <input
                  type="text"
                  value={replyInput}
                  onChange={(e) => setReplyInput(e.target.value)}
                  placeholder="返信を入力..."
                  className="h-8 flex-1 rounded-md border border-[#e5e8ea] px-2.5 text-[13px]"
                />
                <button
                  type="button"
                  onClick={() => postReply(comment.id)}
                  className="shrink-0 rounded-md bg-[#0071bc] px-3.5 text-sm font-bold text-white"
                >
                  送信
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={commentInput}
          onChange={(e) => setCommentInput(e.target.value)}
          placeholder="コメントを入力..."
          className="text-md h-9 flex-1 rounded-md border border-[#e5e8ea] px-3"
        />
        <button
          type="button"
          onClick={postComment}
          className="shrink-0 rounded-md bg-[#0071bc] px-4 text-sm font-bold text-white hover:bg-[#005c99]"
        >
          送信
        </button>
      </div>
    </div>
  );
}

function applyLike<T extends { likes: number; likedByMe: boolean }>(item: T): T {
  const likedByMe = !item.likedByMe;
  return { ...item, likedByMe, likes: item.likes + (likedByMe ? 1 : -1) };
}

type CommentBubbleProps = {
  comment: NoticeComment | NoticeReply;
  isReply?: boolean;
  onLike: () => void;
  onReply?: () => void;
};

function CommentBubble({
  comment,
  isReply = false,
  onLike,
  onReply,
}: CommentBubbleProps) {
  return (
    <div
      className={`flex flex-col gap-1.5 rounded-lg px-3 py-2.5 ${
        isReply ? "bg-[#f0f3f5]" : "bg-[#f7f9fa]"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[13px] font-bold text-[#075985]">
          {comment.authorRole}
        </span>
        <span className="text-[13px] font-bold text-[#2b2b2b]">
          {comment.authorName}
        </span>
      </div>
      <div className="text-sm leading-relaxed whitespace-pre-line text-[#2b2b2b]">
        {comment.text}
      </div>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onLike}
          className={`flex items-center gap-1 text-[13px] font-bold ${
            comment.likedByMe ? "text-[#0071bc]" : "text-[#6b7280]"
          }`}
        >
          👍 {comment.likes}
        </button>
        {!isReply && onReply && (
          <button
            type="button"
            onClick={onReply}
            className="text-[13px] font-bold text-[#0071bc]"
          >
            返信する
          </button>
        )}
      </div>
    </div>
  );
}

export default CommentSection;
