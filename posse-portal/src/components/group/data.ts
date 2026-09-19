// グループ一覧の仮データ（フロント確認用）。HTML版のデータ構造を移植。
// リンク（href）は今回は空のため持たせない。
import type { GroupNode } from "@/components/group/types";

// ===== POSSE生モード：グループタブ =====
// 定例グループ（regular グリッド）
export const posseRegularGroups: GroupNode[] = [
  {
    id: "mu",
    kind: "group",
    name: "MU",
    color: "mu",
    meta: "本日更新",
    unread: true,
  },
  {
    id: "yokomoku",
    kind: "group",
    name: "横もく",
    color: "yokomoku",
    meta: "2日前",
  },
  {
    id: "tatemoku",
    kind: "group",
    name: "縦もく",
    color: "neutral",
    meta: "3日前",
  },
  { id: "hbs", kind: "group", name: "HBS関連", color: "hbs", meta: "5日前" },
];

// 臨時イベント（small グリッド）。夏ハッカソンだけフォルダ（中身あり）。
export const posseTempEvents: GroupNode[] = [
  {
    id: "hackathon",
    kind: "folder",
    name: "夏ハッカソン",
    color: "neutral",
    children: [
      {
        id: "hackathon-all",
        kind: "group",
        name: "夏ハッカソン全体",
        color: "neutral",
        meta: "本日更新",
      },
      {
        id: "hackathon-ops",
        kind: "group",
        name: "夏ハ運営",
        color: "neutral",
        meta: "2日前",
      },
      {
        id: "hackathon-c",
        kind: "group",
        name: "夏ハッカソンチームC",
        color: "neutral",
        meta: "3日前",
      },
    ],
  },
  {
    id: "dx",
    kind: "group",
    name: "夏のDX",
    color: "neutral",
    meta: "1週間前",
  },
  {
    id: "dojo",
    kind: "group",
    name: "POSSE道場",
    color: "neutral",
    meta: "4日前",
  },
];

// ===== POSSE生モード：アーカイブタブ =====
// フォルダ→中身のドリルダウン（中身は「閲覧のみ」）
export const posseArchive: GroupNode[] = [
  {
    id: "summer",
    kind: "folder",
    name: "2026年 夏のイベント",
    color: "neutral",
    children: [
      {
        id: "summer-1",
        kind: "group",
        name: "夏合宿2026",
        color: "neutral",
        viewOnly: true,
      },
      {
        id: "summer-2",
        kind: "group",
        name: "新人歓迎ハッカソン",
        color: "neutral",
        viewOnly: true,
      },
      {
        id: "summer-3",
        kind: "group",
        name: "サマーインターン説明会",
        color: "neutral",
        viewOnly: true,
      },
    ],
  },
  {
    id: "spring",
    kind: "folder",
    name: "2026年 春のイベント",
    color: "neutral",
    children: [
      {
        id: "spring-1",
        kind: "group",
        name: "新歓イベント運営",
        color: "neutral",
        viewOnly: true,
      },
      {
        id: "spring-2",
        kind: "group",
        name: "春のワークショップ",
        color: "neutral",
        viewOnly: true,
      },
    ],
  },
  {
    id: "team2025",
    kind: "folder",
    name: "2025年度 チーム開発",
    color: "neutral",
    children: [
      {
        id: "team2025-1",
        kind: "group",
        name: "チーム開発2025本戦",
        color: "neutral",
        viewOnly: true,
      },
    ],
  },
];

// ===== 本部生モード：ツリー =====
// 各タームのアーカイブカテゴリを生成するヘルパー（HTML版 makeArchiveCategories 相当）
function makeArchiveCategories(prefix: string): GroupNode[] {
  return [
    {
      id: `${prefix}-summer`,
      kind: "folder",
      name: "2026年 夏のイベント",
      color: "neutral",
      children: [
        {
          id: `${prefix}-summer-1`,
          kind: "group",
          name: `${prefix} 夏合宿2026`,
          color: "neutral",
          viewOnly: true,
        },
        {
          id: `${prefix}-summer-2`,
          kind: "group",
          name: `${prefix} 新人歓迎ハッカソン`,
          color: "neutral",
          viewOnly: true,
        },
      ],
    },
    {
      id: `${prefix}-spring`,
      kind: "folder",
      name: "2026年 春のイベント",
      color: "neutral",
      children: [
        {
          id: `${prefix}-spring-1`,
          kind: "group",
          name: `${prefix} 新歓イベント運営`,
          color: "neutral",
          viewOnly: true,
        },
      ],
    },
  ];
}

// 本部生モード：グループタブ（POSSE①〜③ → セクション → グループ/フォルダ）
export const hqGroupsTree: GroupNode[] = [
  {
    id: "p1",
    kind: "folder",
    name: "POSSE①",
    color: "hq",
    meta: "2日前更新",
    children: [
      {
        id: "p1-regular",
        kind: "section",
        name: "定例グループ",
        desc: "毎週・継続的に活動するグループ",
        children: [
          {
            id: "p1-mu",
            kind: "group",
            name: "MU",
            color: "mu",
            meta: "2日前",
          },
          {
            id: "p1-yokomoku",
            kind: "group",
            name: "横もく",
            color: "yokomoku",
            meta: "4日前",
          },
          {
            id: "p1-hbs",
            kind: "group",
            name: "HBS関連",
            color: "hbs",
            meta: "1週間前",
          },
        ],
      },
      {
        id: "p1-temp",
        kind: "section",
        name: "臨時イベント",
        desc: "期間限定で開催され、終了後はアーカイブされます",
        children: [
          {
            id: "p1-dojo",
            kind: "group",
            name: "POSSE道場",
            color: "neutral",
            meta: "1週間前",
          },
        ],
      },
    ],
  },
  {
    id: "p2",
    kind: "folder",
    name: "POSSE②",
    color: "hq",
    meta: "本日更新",
    children: [
      {
        id: "p2-regular",
        kind: "section",
        name: "定例グループ",
        desc: "毎週・継続的に活動するグループ",
        children: [
          {
            id: "p2-mu",
            kind: "group",
            name: "MU",
            color: "mu",
            meta: "本日更新",
          },
          {
            id: "p2-hbs",
            kind: "group",
            name: "HBS関連",
            color: "hbs",
            meta: "3日前",
          },
        ],
      },
      {
        id: "p2-temp",
        kind: "section",
        name: "臨時イベント",
        desc: "期間限定で開催され、終了後はアーカイブされます",
        children: [
          {
            id: "p2-hack",
            kind: "group",
            name: "新歓ハッカソン",
            color: "neutral",
            meta: "5日前",
          },
        ],
      },
    ],
  },
  {
    id: "p3",
    kind: "folder",
    name: "POSSE③（自分の所属）",
    color: "hq",
    meta: "本日更新",
    children: [
      {
        id: "p3-regular",
        kind: "section",
        name: "定例グループ",
        desc: "毎週・継続的に活動するグループ",
        children: [
          {
            id: "p3-mu",
            kind: "group",
            name: "MU",
            color: "mu",
            meta: "本日更新",
            unread: true,
          },
          {
            id: "p3-yokomoku",
            kind: "group",
            name: "横もく",
            color: "yokomoku",
            meta: "2日前",
          },
          {
            id: "p3-tatemoku",
            kind: "group",
            name: "縦もく",
            color: "neutral",
            meta: "3日前",
          },
          {
            id: "p3-hbs",
            kind: "group",
            name: "HBS関連",
            color: "hbs",
            meta: "5日前",
          },
        ],
      },
      {
        id: "p3-temp",
        kind: "section",
        name: "臨時イベント",
        desc: "期間限定で開催され、終了後はアーカイブされます",
        children: [
          {
            id: "p3-hackathon",
            kind: "folder",
            name: "夏ハッカソン",
            color: "neutral",
            children: [
              {
                id: "p3-hackathon-all",
                kind: "group",
                name: "夏ハッカソン全体",
                color: "neutral",
                meta: "本日更新",
              },
              {
                id: "p3-hackathon-ops",
                kind: "group",
                name: "夏ハ運営",
                color: "neutral",
                meta: "2日前",
              },
              {
                id: "p3-hackathon-c",
                kind: "group",
                name: "夏ハッカソンチームC",
                color: "neutral",
                meta: "3日前",
              },
            ],
          },
          {
            id: "p3-dx",
            kind: "group",
            name: "夏のDX",
            color: "neutral",
            meta: "1週間前",
          },
          {
            id: "p3-dojo",
            kind: "group",
            name: "POSSE道場",
            color: "neutral",
            meta: "4日前",
          },
        ],
      },
    ],
  },
];

// 本部生モード：アーカイブタブ（ターム → ①②③/フェーズ → カテゴリ → グループ）
export const hqArchiveTree: GroupNode[] = [
  {
    id: "necchu",
    kind: "folder",
    name: "熱中ターム",
    color: "hq",
    children: [
      {
        id: "necchu-1",
        kind: "folder",
        name: "①",
        color: "neutral",
        children: makeArchiveCategories("熱中①"),
      },
      {
        id: "necchu-2",
        kind: "folder",
        name: "②",
        color: "neutral",
        children: makeArchiveCategories("熱中②"),
      },
      {
        id: "necchu-3",
        kind: "folder",
        name: "③",
        color: "neutral",
        children: makeArchiveCategories("熱中③"),
      },
    ],
  },
  {
    id: "kessoku",
    kind: "folder",
    name: "結束ターム",
    color: "hq",
    children: [
      {
        id: "kessoku-56",
        kind: "folder",
        name: "フェーズ5・6",
        color: "neutral",
        children: makeArchiveCategories("結束フェーズ5・6"),
      },
      {
        id: "kessoku-78",
        kind: "folder",
        name: "フェーズ7・8",
        color: "neutral",
        children: makeArchiveCategories("結束フェーズ7・8"),
      },
    ],
  },
];
