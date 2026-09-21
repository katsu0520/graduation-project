import type { Group, GroupMember } from "@/types/group";

export const groups: Group[] = [
  {
    id: 2,
    name: "熱中_③MU",
    subtitle: "所属ターム活動ポータル",
    description:
      "POSSE③ 熱中タームの定例ミーティング(MU)に関するグループです。毎週の活動内容・課題・Zoom情報などがここで共有されます。欠席連絡や質問は、各回のお知らせに紐づくスレッドで行ってください。",
  },
];

export const groupMembers: Record<number, GroupMember[]> = {
  2: [
    { id: 1, name: "佐藤大介", posse: "③", term: "4.0期生", canEdit: true },
    { id: 2, name: "高橋陽子", posse: "③", term: "4.0期生", canEdit: true },
    { id: 3, name: "田中美咲", posse: "③", term: "4.0期生", canEdit: false },
    { id: 4, name: "鈴木一郎", posse: "③", term: "4.0期生", canEdit: false },
    { id: 5, name: "伊藤健太", posse: "③", term: "4.0期生", canEdit: false },
    { id: 6, name: "渡辺さくら", posse: "③", term: "4.0期生", canEdit: false },
  ],
};
