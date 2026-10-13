// lib/dummy/outbox.data.ts
// 情報発信（お知らせ作成・広告バナー）画面で使うダミーデータ。
// 元HTML の <script> 内 OB_GROUPS / FULL / FOLDER / FG / groupsFor / gOf / ROLE_NAME を写したもの。
//
// 一覧ページの groupData.ts とは別物として持つ理由:
//   お知らせ作成では「グループ名（年度・POSSE まで入る一意名）」「ハッシュタグ（重複可）」
//   「サバリ権限で発信できるか」「格納先フォルダのパス配列」「丸アイコン色」を使う。
//   これらは groups テーブル由来の groupData.ts には無いため、画面専用のモデルを用意する。
//   バックエンド接続時はリポジトリ実装へ差し替える。

import { currentUser } from "@/lib/dummy/userData";
import type { BadgeRole } from "@/types/user";

// 発信できるロール（元HTML ROLE_NAME）。本部・サバリのみ。
export const ROLE_NAME: Record<BadgeRole, string> = {
  honbu: "本部",
  sabari: "サバリ",
};

// お知らせ作成で扱うグループの形（元HTML OB_GROUPS の各要素）。
export type OutboxGroup = {
  // 一意なグループ id。
  id: string;
  // グループ名（年度・POSSE まで入る一意名。元HTML FULL[id][0]）。
  name: string;
  // ハッシュタグ（重複可。元HTML FULL[id][1]）。
  tag: string;
  // サバリ権限で発信できるグループか（元HTML FULL[id][2]）。
  sabari: boolean;
  // 丸アイコン・タグの色（元HTML groupsData.color）。
  color: string;
  // 格納先フォルダのパス（元HTML FOLDER[id]）。
  folder: string[];
};

// 元HTML groupsData（id・color）。name/tag/sabari は FULL、folder は FOLDER から合成する。
const GROUPS_BASE: { id: string; color: string }[] = [
  { id: "mu", color: "#BFE7FA" },
  { id: "yokomoku", color: "#CDEFDD" },
  { id: "posse3", color: "#F4B7A5" },
  { id: "hbs", color: "#DEE4EB" },
  { id: "sabari3", color: "#DDD3FA" },
  { id: "culture3", color: "#DDD3FA" },
  { id: "natsuha", color: "#F8CFE0" },
  { id: "natsuha-ops", color: "#F8CFE0" },
  { id: "natsuha-c", color: "#F8CFE0" },
  { id: "event-dx", color: "#F4B7A5" },
  { id: "dojo", color: "#F8CFE0" },
];

// グループ名（重複不可）・ハッシュタグ（重複OK）・サバリ発信可否（元HTML FULL）。
// [name, tag, sabari(1/0)]
const FULL: Record<string, [string, string, number]> = {
  mu: ["2026年前期③MU", "MU", 1],
  yokomoku: ["2026年前期 横もく", "横もく", 0],
  posse3: ["2026年前期 POSSE③", "POSSE③", 1],
  hbs: ["2026年 HBS関連", "HBS関連", 0],
  sabari3: ["2026年前期 ③サバリ", "③サバリ", 1],
  culture3: ["2026年前期 ③カルチャー局", "③カルチャー局", 1],
  natsuha: ["2026年 夏ハッカソン", "夏ハッカソン", 0],
  "natsuha-ops": ["2026年 夏ハッカソン運営", "夏ハ運営", 1],
  "natsuha-c": ["2026年 夏ハッカソンチームC", "夏ハッカソンチームC", 1],
  "event-dx": ["2026年 夏のDX", "夏のDX", 0],
  dojo: ["2026年 POSSE道場", "POSSE道場", 0],
};

// 格納先フォルダ（元HTML FOLDER）。フォルダ管理の階層と同じ並び。
const FOLDER: Record<string, string[]> = {
  mu: ["2026年度", "熱中", "③", "MU"],
  yokomoku: ["2026年度", "熱中", "POSSE共通", "横もく"],
  posse3: ["2026年度", "熱中", "③", "POSSE③"],
  hbs: ["2026年度", "POSSE全体", "HarborS"],
  sabari3: ["2026年度", "結束", "結束サバリ"],
  culture3: ["2026年度", "熱中", "③", "イベント"],
  natsuha: ["2026年度", "POSSE全体", "合宿", "夏ハッカソン"],
  "natsuha-ops": ["2026年度", "POSSE全体", "合宿", "夏ハッカソン"],
  "natsuha-c": [
    "2026年度",
    "熱中",
    "POSSE共通",
    "ハッカソン",
    "夏ハッカソン",
    "③",
    "team3A",
  ],
  "event-dx": ["2026年度", "熱中", "③", "イベント", "夏のDX"],
  dojo: ["2026年度", "POSSE共通資料"],
  mu2: ["2026年度", "熱中", "②", "MU"],
};

// お知らせ作成で選べるグループ一覧（元HTML OB_GROUPS）。
// groupsData を元に FULL/FOLDER を合成し、末尾に別年度の mu2 を足す。
export const OB_GROUPS: OutboxGroup[] = GROUPS_BASE.map((g) => ({
  id: g.id,
  name: FULL[g.id][0],
  tag: FULL[g.id][1],
  sabari: !!FULL[g.id][2],
  color: g.color,
  folder: FOLDER[g.id],
})).concat([
  {
    id: "mu2",
    name: "2026年前期②MU",
    tag: "MU",
    sabari: false,
    color: "#BFE7FA",
    folder: FOLDER.mu2,
  },
]);

// タグ色（背景）→ 文字色の対応（元HTML FG）。
const FG: Record<string, string> = {
  "#BFE7FA": "#0F5FA8",
  "#CDEFDD": "#1F7A56",
  "#F4B7A5": "#A8452A",
  "#DEE4EB": "#5B6B7C",
  "#DDD3FA": "#5F45B8",
  "#F8CFE0": "#A8336A",
};

// グループ色から前景色を引く（未登録はデフォルト青）。
export const groupForeground = (color: string): string =>
  FG[color] ?? "#0F5FA8";

// id からグループを引く（元HTML gOf）。
export const groupById = (id: string): OutboxGroup | undefined =>
  OB_GROUPS.find((g) => g.id === id);

// 役割で発信できるグループ（元HTML groupsFor）。本部は全部、サバリは sabari=true のみ。
export const groupsForRole = (role: BadgeRole): OutboxGroup[] =>
  OB_GROUPS.filter((g) => role === "honbu" || g.sabari);

// 現在ユーザーが発信できる役割（元HTML roles = currentUser.roles.filter(r => ROLE_NAME[r])）。
// badgeRoles には sabari / honbu のみ入るため、そのまま使える。
export const senderRoles: BadgeRole[] = currentUser.badgeRoles.filter(
  (r): r is BadgeRole => r === "honbu" || r === "sabari",
);

// 初期の発信ロール（元HTML st.role = roles.includes('honbu') ? 'honbu' : roles[0]）。
export const defaultSenderRole: BadgeRole | undefined = senderRoles.includes(
  "honbu",
)
  ? "honbu"
  : senderRoles[0];
