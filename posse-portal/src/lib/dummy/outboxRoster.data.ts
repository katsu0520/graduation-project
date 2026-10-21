// lib/dummy/outboxRoster.data.ts
// 個人宛（DM）お知らせの相手選びで使う名簿ダミー（元HTML の ROSTER / PHASES / ROLES）。
// バックエンド接続前の暫定。接続時は profiles 等のリポジトリ実装へ差し替える。

// 名簿の1人（元HTML ROSTER の各要素）。
export type RosterMember = {
  id: string;
  name: string;
  email: string;
  // 所属POSSE（①②③）。
  posse: string;
  // フェーズ（PHASES のいずれか）。
  phase: string;
  // ロール（メンバー / サバリ / 本部）。
  role: string;
  // 期（例: 3.0期生）。
  term: string;
};

// 名簿（元HTML ROSTER）。
export const ROSTER: RosterMember[] = [
  {
    id: "m01",
    name: "井上大和",
    email: "inoue@example.com",
    posse: "①",
    phase: "phase1",
    role: "メンバー",
    term: "3.0期生",
  },
  {
    id: "m02",
    name: "斎藤陽菜",
    email: "saito@example.com",
    posse: "①",
    phase: "phase2",
    role: "サバリ",
    term: "3.0期生",
  },
  {
    id: "m03",
    name: "松本悠斗",
    email: "matsumoto@example.com",
    posse: "①",
    phase: "結束5,6",
    role: "メンバー",
    term: "3.0期生",
  },
  {
    id: "m04",
    name: "中村優",
    email: "nakamura@example.com",
    posse: "②",
    phase: "phase3",
    role: "メンバー",
    term: "3.5期生",
  },
  {
    id: "m05",
    name: "小林綾",
    email: "kobayashi@example.com",
    posse: "②",
    phase: "phase3",
    role: "サバリ",
    term: "3.5期生",
  },
  {
    id: "m06",
    name: "清水美月",
    email: "shimizu@example.com",
    posse: "②",
    phase: "結束5,6",
    role: "メンバー",
    term: "3.5期生",
  },
  {
    id: "m07",
    name: "山田蒼",
    email: "yamadaa@example.com",
    posse: "②",
    phase: "結束7,8",
    role: "メンバー",
    term: "3.5期生",
  },
  {
    id: "m08",
    name: "森優花",
    email: "mori@example.com",
    posse: "②",
    phase: "結束7,8",
    role: "メンバー",
    term: "3.5期生",
  },
  {
    id: "m09",
    name: "佐藤大介",
    email: "sato@example.com",
    posse: "③",
    phase: "phase4",
    role: "サバリ",
    term: "4.0期生",
  },
  {
    id: "m10",
    name: "高橋陽子",
    email: "takahashi@example.com",
    posse: "③",
    phase: "phase4",
    role: "サバリ",
    term: "4.0期生",
  },
  {
    id: "m11",
    name: "田中美咲",
    email: "tanaka@example.com",
    posse: "③",
    phase: "phase4",
    role: "メンバー",
    term: "4.0期生",
  },
  {
    id: "m12",
    name: "鈴木一郎",
    email: "suzuki@example.com",
    posse: "③",
    phase: "phase3",
    role: "メンバー",
    term: "4.0期生",
  },
  {
    id: "m13",
    name: "伊藤健太",
    email: "ito@example.com",
    posse: "③",
    phase: "phase3",
    role: "メンバー",
    term: "4.0期生",
  },
  {
    id: "m14",
    name: "渡辺さくら",
    email: "watanabe@example.com",
    posse: "③",
    phase: "phase2",
    role: "メンバー",
    term: "4.0期生",
  },
  {
    id: "m15",
    name: "山田花子",
    email: "yamadah@example.com",
    posse: "③",
    phase: "phase4",
    role: "本部",
    term: "4.0期生",
  },
  {
    id: "m16",
    name: "岡田陸",
    email: "okada@example.com",
    posse: "③",
    phase: "結束7,8",
    role: "メンバー",
    term: "4.0期生",
  },
  {
    id: "m17",
    name: "福田咲良",
    email: "fukuda@example.com",
    posse: "③",
    phase: "結束7,8",
    role: "メンバー",
    term: "4.0期生",
  },
  {
    id: "m18",
    name: "橋本蒼太",
    email: "hashimoto@example.com",
    posse: "③",
    phase: "結束5,6",
    role: "本部",
    term: "4.0期生",
  },
];

// 所属POSSE 候補（元HTML の ['①','②','③']）。
export const POSSE_OPTIONS = ["①", "②", "③"];

// フェーズ候補（元HTML PHASES）。
export const PHASES = [
  "phase1",
  "phase2",
  "phase3",
  "phase4",
  "結束5,6",
  "結束7,8",
];

// ロール候補（元HTML ROLES。絞り込み用。メンバーは含めない）。
export const ROLES = ["本部", "サバリ"];
