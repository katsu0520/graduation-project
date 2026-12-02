// ユーザー管理画面のダミーデータ（元HTML の named + 確認用の生成分）。本番では API の一覧に置き換える。
import type { ManagedUser } from "@/types/userManagement";

const NAMED_USERS: ManagedUser[] = [
  {
    id: "u1",
    name: "佐藤大介",
    kana: "さとうだいすけ",
    posse: "③",
    term: "4.0期生",
    phase: "phase3",
    roles: ["sabari"],
    email: "sato.d@example.com",
  },
  {
    id: "u2",
    name: "高橋陽子",
    kana: "たかはしようこ",
    posse: "③",
    term: "4.0期生",
    phase: "phase3",
    roles: ["sabari"],
    email: "takahashi.y@example.com",
  },
  {
    id: "u3",
    name: "山田太郎",
    kana: "やまだたろう",
    posse: null,
    term: null,
    phase: null,
    roles: ["hq"],
    email: "yamada.t@example.com",
  },
  {
    id: "u4",
    name: "山田花子",
    kana: "やまだはなこ",
    posse: "③",
    term: "4.0期生",
    phase: "phase3",
    roles: ["hq", "sabari"],
    email: "yamada.h@example.com",
  },
  {
    id: "u5",
    name: "田中美咲",
    kana: "たなかみさき",
    posse: "③",
    term: "4.0期生",
    phase: "phase3",
    roles: [],
    email: "tanaka.m@example.com",
  },
  {
    id: "u6",
    name: "鈴木一郎",
    kana: "すずきいちろう",
    posse: "③",
    term: "4.0期生",
    phase: "phase2",
    roles: [],
    email: "suzuki.i@example.com",
  },
  {
    id: "u7",
    name: "中村優",
    kana: "なかむらゆう",
    posse: "②",
    term: "3.5期生",
    phase: "結束5,6",
    roles: [],
    email: "nakamura.y@example.com",
  },
  {
    id: "u8",
    name: "小林綾",
    kana: "こばやしあや",
    posse: "②",
    term: "3.5期生",
    phase: "結束5,6",
    roles: ["sabari"],
    email: "kobayashi.a@example.com",
  },
  {
    id: "u9",
    name: "石川舞",
    kana: "いしかわまい",
    posse: "①",
    term: "3.0期生",
    phase: "結束7,8",
    roles: [],
    email: "ishikawa.m@example.com",
  },
];

// ページ送り・並べ替えの確認用ダミー（元HTML のループ生成を静的に再現。本番では API の一覧に置き換える）。
const FAMILY_NAMES: [string, string][] = [
  ["伊藤", "いとう"],
  ["渡辺", "わたなべ"],
  ["加藤", "かとう"],
  ["吉田", "よしだ"],
  ["松本", "まつもと"],
  ["井上", "いのうえ"],
  ["木村", "きむら"],
  ["林", "はやし"],
  ["斎藤", "さいとう"],
  ["清水", "しみず"],
  ["山口", "やまぐち"],
  ["森", "もり"],
  ["阿部", "あべ"],
  ["池田", "いけだ"],
  ["橋本", "はしもと"],
  ["山下", "やました"],
  ["石井", "いしい"],
  ["長谷川", "はせがわ"],
  ["前田", "まえだ"],
  ["藤田", "ふじた"],
];
const GIVEN_NAMES: [string, string][] = [
  ["蓮", "れん"],
  ["陽菜", "ひな"],
  ["湊", "みなと"],
  ["結衣", "ゆい"],
  ["大和", "やまと"],
  ["凛", "りん"],
  ["颯太", "そうた"],
  ["さくら", "さくら"],
  ["悠真", "ゆうま"],
  ["葵", "あおい"],
  ["拓海", "たくみ"],
  ["真央", "まお"],
];
const GENERATIONS: { posse: string; term: string; phases: string[] }[] = [
  {
    posse: "③",
    term: "4.0期生",
    phases: ["phase1", "phase2", "phase3", "phase4"],
  },
  { posse: "②", term: "3.5期生", phases: ["結束5,6", "phase4"] },
  { posse: "①", term: "3.0期生", phases: ["結束7,8", "結束5,6"] },
];

const GENERATED_USERS: ManagedUser[] = Array.from({ length: 46 }, (_, i) => {
  const family = FAMILY_NAMES[(i * 7) % FAMILY_NAMES.length];
  const given = GIVEN_NAMES[(i * 5) % GIVEN_NAMES.length];
  const gen = GENERATIONS[i % 3];
  return {
    id: `d${i + 1}`,
    name: family[0] + given[0],
    kana: family[1] + given[1],
    posse: gen.posse,
    term: gen.term,
    phase: gen.phases[i % gen.phases.length],
    roles: i % 11 === 0 ? ["sabari"] : [],
    email: `user${i + 1}@example.com`,
  };
});

export const DUMMY_USERS: ManagedUser[] = [...NAMED_USERS, ...GENERATED_USERS];
