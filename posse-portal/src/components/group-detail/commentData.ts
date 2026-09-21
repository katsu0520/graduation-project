import type { NoticeComment } from "./commentTypes";

export const noticeCommentsData: Record<number, NoticeComment[]> = {
  10: [
    {
      id: "c1",
      authorName: "③4.0期生高橋陽子",
      authorRole: "サバリ",
      text: "よろしくお願いします！楽しみです😊",
      likes: 1,
      likedByMe: false,
      replies: [
        {
          id: "c1r1",
          authorName: "③4.0期生佐藤大介",
          authorRole: "サバリ",
          text: "こちらこそ！チーム紹介の準備しておいてください🙌",
          likes: 0,
          likedByMe: false,
        },
      ],
    },
  ],
  11: [
    {
      id: "c2",
      authorName: "③4.0期生鈴木一郎",
      authorRole: "サバリ",
      text: "ワークシート事前に記入していきますね！",
      likes: 1,
      likedByMe: false,
      replies: [],
    },
  ],
  12: [
    {
      id: "c3",
      authorName: "③4.0期生伊藤健太",
      authorRole: "サバリ",
      text: "ゲストの方はどんな分野の方ですか？",
      likes: 0,
      likedByMe: false,
      replies: [],
    },
  ],
  13: [
    {
      id: "c4",
      authorName: "③4.0期生渡辺さくら",
      authorRole: "サバリ",
      text: "先輩に質問できるの楽しみです😊",
      likes: 1,
      likedByMe: false,
      replies: [
        {
          id: "c4r1",
          authorName: "③4.0期生高橋陽子",
          authorRole: "サバリ",
          text: "質問リスト作っておきます！",
          likes: 0,
          likedByMe: false,
        },
      ],
    },
  ],
  14: [
    {
      id: "c5",
      authorName: "③4.0期生田中美咲",
      authorRole: "サバリ",
      text: "テストの範囲はこれまでの全部ですか？",
      likes: 2,
      likedByMe: false,
      replies: [
        {
          id: "c5r1",
          authorName: "③4.0期生佐藤大介",
          authorRole: "サバリ",
          text: "第1回〜第4回の内容が中心です！",
          likes: 1,
          likedByMe: false,
        },
      ],
    },
  ],
};
