export type NoticeComment = {
  id: string;
  authorName: string;
  authorRole: string;
  text: string;
  likes: number;
  likedByMe: boolean;
  replies: NoticeReply[];
};

export type NoticeReply = Omit<NoticeComment, "replies">;
