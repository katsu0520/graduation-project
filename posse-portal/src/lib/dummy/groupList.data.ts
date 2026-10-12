// lib/dummy/groupList.data.ts
// グループ一覧画面（/group）の表示用ツリーデータと型・ヘルパ。
//
// フォルダ階層とグループは Supabase シード（supabase/seeds/07_folders.sql / 08_groups.sql）を
// そのまま写したダミーデータから組み立てる。将来はこの SEED_FOLDERS / SEED_GROUPS を
// repository（folders × groups）に差し替える想定。
//
// 表示モードで構成が変わる（元HTML と同じ考え方）:
//   POSSE 生として（posse）… 自分が閲覧できるグループを「フォルダ関係なく横並び」で表示。
//                              定例グループ / 臨時イベント の 2 セクションに分ける。
//   本部生として（hq）    … シードのフォルダ階層をそのまま辿れる（全グループ）。
//   アーカイブ（共通）    … 年度（2026）始まりのフォルダ階層で、アーカイブ済みだけ。
//
// ツリーのノードは 3 種類:
//   section : 「定例グループ」「臨時イベント」の見出し付きグループ束（POSSE 生の groups で使う）
//   folder  : フォルダ（開くと配下へ潜る。本部生の groups / アーカイブで使う）
//   group   : グループ 1 件（カードで表示。葉ノード）
//
// 画像は public 配下 /group/<key>.jpg に置くとカード上部に表示される（無ければ色面）。

// ===== 基本の種別・列挙 =====

// 表示モード（POSSE 生として / 本部生として）。
//   posse … 自分が見れるグループを定例/臨時の 2 セクションで横並び表示（フォルダなし）
//   hq    … フォルダ階層をそのまま辿る（本部権限者のみ切替可能）
export type GroupMode = "posse" | "hq";

// タブ（通常グループ / アーカイブ）。
//   groups  … archived=false のフォルダ／グループ
//   archive … archived=true を含むフォルダ／グループ
export type GroupTab = "groups" | "archive";

// グループの種別（定例グループ系 / 臨時イベント系）。検索の「種別」絞り込みで使用。
export type GroupType = "regular" | "event";

// STYLE のキー（カードの配色）。フォルダ名から機械的に割り当てる。
export type GroupStyleKey =
  | "posse"
  | "necchu"
  | "kessoku"
  | "event"
  | "sabari"
  | "archive";

// ===== ノードの型 =====

// グループ 1 件。
export type GroupNode = {
  kind: "group";
  id: string;
  style: GroupStyleKey;
  tag: string;
  name: string;
  desc: string;
  members: number;
  // 開催・活動期間（"YYYY/MM/DD"）。検索の期間絞り込み・カード表示に使う。
  // ※ シードに期間カラムが無いため、ダミーで付与する（toGroupNode / groupPeriod 参照）。
  from: string;
  to: string;
  href: string;
  type: GroupType;
  // 任意: 未読ドット / 閲覧のみバッジ / 画像キー。
  unread?: boolean;
  viewOnly?: boolean;
  img?: string;
};

// 見出し付きグループ束（POSSE 生の「定例グループ」「臨時イベント」）。
export type SectionNode = {
  kind: "section";
  id: string;
  name: string;
  desc: string;
  children: GroupNode[];
};

// フォルダ（開くと children へ潜る）。
export type FolderNode = {
  kind: "folder";
  id: string;
  name: string;
  desc: string;
  children: TreeNode[];
  // 最上位（ルート直下）フォルダかどうか（カードの見た目を濃い色にする）。
  top?: boolean;
};

export type TreeNode = GroupNode | SectionNode | FolderNode;

// モード別のツリー（groups / archive）。
export type GroupTree = { groups: TreeNode[]; archive: TreeNode[] };

// ===== 配色（フォルダ名から機械的に割り当て） =====

export const STYLE: Record<GroupStyleKey, { fg: string; tint: string }> = {
  posse: { fg: "#A8452A", tint: "#F4B7A5" }, // POSSE 全体系（オレンジ）
  necchu: { fg: "#0F5FA8", tint: "#BFE7FA" }, // 熱中系（水色）
  kessoku: { fg: "#1F7A56", tint: "#CDEFDD" }, // 結束系（緑）
  event: { fg: "#A8336A", tint: "#F8CFE0" }, // イベント／ハッカソン系（ピンク）
  sabari: { fg: "#5F45B8", tint: "#DDD3FA" }, // サバリ系（紫）
  archive: { fg: "#5B6B7C", tint: "#E4ECF3" }, // アーカイブ（淡いグレー）
};

// ===== シード写し（07_folders.sql / 08_groups.sql） =====

// public.folders（07_folders.sql）。root(2026) は UI 上は使わず、その直下を最上位として扱う。
type SeedFolder = {
  id: number;
  name: string;
  archived: boolean;
  parentId: number | null;
};
const SEED_FOLDERS: SeedFolder[] = [
  { id: 1, name: "2026", archived: false, parentId: null },
  { id: 2, name: "POSSE全体", archived: false, parentId: 1 },
  { id: 3, name: "合宿", archived: false, parentId: 2 },
  { id: 4, name: "インターン募集", archived: false, parentId: 2 },
  { id: 5, name: "結束", archived: false, parentId: 1 },
  { id: 6, name: "MU", archived: false, parentId: 5 },
  { id: 7, name: "イベント", archived: false, parentId: 5 },
  { id: 8, name: "ph5.6", archived: false, parentId: 5 },
  { id: 9, name: "ph7", archived: false, parentId: 5 },
  { id: 10, name: "結束サバリ", archived: false, parentId: 5 },
  { id: 11, name: "熱中", archived: false, parentId: 1 },
  { id: 12, name: "POSSE共通", archived: false, parentId: 11 },
  { id: 13, name: "イベント", archived: false, parentId: 12 },
  { id: 14, name: "ハッカソン", archived: false, parentId: 12 },
  { id: 15, name: "新ハ7.0", archived: true, parentId: 14 },
  { id: 16, name: "新ハ7.5", archived: false, parentId: 14 },
  { id: 17, name: "夏ハ", archived: false, parentId: 14 },
  { id: 18, name: "チー開", archived: false, parentId: 14 },
  { id: 19, name: "①", archived: true, parentId: 15 },
  { id: 20, name: "②", archived: true, parentId: 15 },
  { id: 21, name: "③", archived: true, parentId: 15 },
  { id: 22, name: "①", archived: false, parentId: 16 },
  { id: 23, name: "②", archived: false, parentId: 16 },
  { id: 24, name: "③", archived: false, parentId: 16 },
  { id: 25, name: "①", archived: false, parentId: 17 },
  { id: 26, name: "②", archived: false, parentId: 17 },
  { id: 27, name: "③", archived: false, parentId: 17 },
  { id: 28, name: "①", archived: false, parentId: 18 },
  { id: 29, name: "②", archived: false, parentId: 18 },
  { id: 30, name: "③", archived: false, parentId: 18 },
  { id: 31, name: "①", archived: false, parentId: 11 },
  { id: 32, name: "イベント", archived: false, parentId: 31 },
  { id: 33, name: "②", archived: false, parentId: 11 },
  { id: 34, name: "イベント", archived: false, parentId: 33 },
  { id: 35, name: "③", archived: false, parentId: 11 },
  { id: 36, name: "イベント", archived: false, parentId: 35 },
  { id: 37, name: "熱中サバリ", archived: false, parentId: 11 },
  { id: 38, name: "就活", archived: false, parentId: 1 },
];

// public.groups（08_groups.sql）。
type SeedGroup = {
  id: number;
  name: string;
  archived: boolean;
  folderId: number;
};
const SEED_GROUPS: SeedGroup[] = [
  { id: 1, name: "POSSEフェス_2026", archived: false, folderId: 2 },
  { id: 2, name: "POSSE道場_2026", archived: false, folderId: 2 },
  { id: 3, name: "HarborS_2026", archived: false, folderId: 2 },
  { id: 4, name: "夏ハ全体_2026", archived: false, folderId: 3 },
  { id: 5, name: "チー開合宿_2026", archived: false, folderId: 3 },
  { id: 6, name: "commune養成募集_2026", archived: false, folderId: 4 },
  { id: 7, name: "Job養成募集_2026", archived: false, folderId: 4 },
  { id: 8, name: "結束全体_2026", archived: false, folderId: 5 },
  { id: 9, name: "結束MU前半_2026", archived: false, folderId: 6 },
  { id: 10, name: "結束MU後半_2026", archived: false, folderId: 6 },
  { id: 11, name: "結束冬バケ_2026", archived: false, folderId: 7 },
  { id: 12, name: "結束春バケ_2026", archived: true, folderId: 7 },
  { id: 13, name: "結束ウェルパ_2026", archived: true, folderId: 7 },
  { id: 14, name: "結束夏バケ_2026", archived: false, folderId: 7 },
  { id: 15, name: "プロダクトビジネス_2026", archived: false, folderId: 8 },
  { id: 16, name: "選択カリキュラム_2026", archived: false, folderId: 8 },
  { id: 17, name: "卒業制作_2026", archived: false, folderId: 9 },
  { id: 18, name: "結束サバリ&本部_2026", archived: false, folderId: 10 },
  { id: 19, name: "横もく_2026", archived: false, folderId: 12 },
  { id: 20, name: "入学式7.0_2026", archived: true, folderId: 13 },
  { id: 21, name: "入学式7.5_2026", archived: false, folderId: 13 },
  { id: 22, name: "新ハ7.0全体_2026", archived: true, folderId: 15 },
  { id: 23, name: "新ハ7.0①A_2026", archived: true, folderId: 19 },
  { id: 24, name: "新ハ7.0①B_2026", archived: true, folderId: 19 },
  { id: 25, name: "新ハ7.0①C_2026", archived: true, folderId: 19 },
  { id: 26, name: "新ハ7.0②A_2026", archived: true, folderId: 20 },
  { id: 27, name: "新ハ7.0②B_2026", archived: true, folderId: 20 },
  { id: 28, name: "新ハ7.0②C_2026", archived: true, folderId: 20 },
  { id: 29, name: "新ハ7.0③A_2026", archived: true, folderId: 21 },
  { id: 30, name: "新ハ7.0③B_2026", archived: true, folderId: 21 },
  { id: 31, name: "新ハ7.0③C_2026", archived: true, folderId: 21 },
  { id: 32, name: "新ハ7.5全体_2026", archived: false, folderId: 16 },
  { id: 33, name: "新ハ7.5①A_2026", archived: false, folderId: 22 },
  { id: 34, name: "新ハ7.5①B_2026", archived: false, folderId: 22 },
  { id: 35, name: "新ハ7.5①C_2026", archived: false, folderId: 22 },
  { id: 36, name: "新ハ7.5②A_2026", archived: false, folderId: 23 },
  { id: 37, name: "新ハ7.5②B_2026", archived: false, folderId: 23 },
  { id: 38, name: "新ハ7.5②C_2026", archived: false, folderId: 23 },
  { id: 39, name: "新ハ7.5③A_2026", archived: false, folderId: 24 },
  { id: 40, name: "新ハ7.5③B_2026", archived: false, folderId: 24 },
  { id: 41, name: "新ハ7.5③C_2026", archived: false, folderId: 24 },
  { id: 42, name: "夏ハ熱中全体_2026", archived: false, folderId: 17 },
  { id: 43, name: "夏ハ①A_2026", archived: false, folderId: 25 },
  { id: 44, name: "夏ハ①B_2026", archived: false, folderId: 25 },
  { id: 45, name: "夏ハ①C_2026", archived: false, folderId: 25 },
  { id: 46, name: "夏ハ②A_2026", archived: false, folderId: 26 },
  { id: 47, name: "夏ハ②B_2026", archived: false, folderId: 26 },
  { id: 48, name: "夏ハ②C_2026", archived: false, folderId: 26 },
  { id: 49, name: "夏ハ③A_2026", archived: false, folderId: 27 },
  { id: 50, name: "夏ハ③B_2026", archived: false, folderId: 27 },
  { id: 51, name: "夏ハ③C_2026", archived: false, folderId: 27 },
  { id: 52, name: "チー開全体_2026", archived: false, folderId: 18 },
  { id: 53, name: "チー開①A_2026", archived: false, folderId: 28 },
  { id: 54, name: "チー開①B_2026", archived: false, folderId: 28 },
  { id: 55, name: "チー開①C_2026", archived: false, folderId: 28 },
  { id: 56, name: "チー開②A_2026", archived: false, folderId: 29 },
  { id: 57, name: "チー開②B_2026", archived: false, folderId: 29 },
  { id: 58, name: "チー開②C_2026", archived: false, folderId: 29 },
  { id: 59, name: "チー開③A_2026", archived: false, folderId: 30 },
  { id: 60, name: "チー開③B_2026", archived: false, folderId: 30 },
  { id: 61, name: "チー開③C_2026", archived: false, folderId: 30 },
  { id: 62, name: "POSSE①_2026", archived: false, folderId: 31 },
  { id: 63, name: "熱中①MU_2026", archived: false, folderId: 31 },
  { id: 64, name: "課題サポート①_2026", archived: false, folderId: 32 },
  { id: 65, name: "ウェルパ7.0①_2026", archived: true, folderId: 32 },
  { id: 66, name: "HarborSウィーク①_2026", archived: false, folderId: 32 },
  { id: 67, name: "夏のDX①_2026", archived: false, folderId: 32 },
  { id: 68, name: "POSSE②_2026", archived: false, folderId: 33 },
  { id: 69, name: "熱中②MU_2026", archived: false, folderId: 33 },
  { id: 70, name: "課題サポート②_2026", archived: false, folderId: 34 },
  { id: 71, name: "ウェルパ7.0②_2026", archived: true, folderId: 34 },
  { id: 72, name: "HarborSウィーク②_2026", archived: false, folderId: 34 },
  { id: 73, name: "夏のDX②_2026", archived: false, folderId: 34 },
  { id: 74, name: "POSSE③_2026", archived: false, folderId: 35 },
  { id: 75, name: "熱中③MU_2026", archived: false, folderId: 35 },
  { id: 76, name: "課題サポート③_2026", archived: false, folderId: 36 },
  { id: 77, name: "ウェルパ7.0③_2026", archived: true, folderId: 36 },
  { id: 78, name: "HarborSウィーク③_2026", archived: false, folderId: 36 },
  { id: 79, name: "夏のDX③_2026", archived: false, folderId: 36 },
  { id: 80, name: "熱中サバリ全体_2026", archived: false, folderId: 37 },
  { id: 81, name: "熱中①サバリ&本部_2026", archived: false, folderId: 37 },
  { id: 82, name: "熱中②サバリ&本部_2026", archived: false, folderId: 37 },
  { id: 83, name: "熱中③サバリ&本部_2026", archived: false, folderId: 37 },
  { id: 84, name: "熱中本部&代表_2026", archived: false, folderId: 37 },
  { id: 85, name: "POSSE就活_2026", archived: false, folderId: 38 },
];

// グループ閲覧人数（SEED_STATE_2026.md §5 の view 列。未記載は既定 30）。
const MEMBERS: Record<number, number> = {
  1: 80, 2: 80, 3: 80, 4: 80, 5: 80, 6: 80, 7: 80,
  8: 20, 9: 20, 10: 20, 11: 20, 12: 20, 13: 20, 14: 20,
  15: 17, 16: 17, 17: 15, 18: 13, 19: 70, 20: 40, 21: 28,
  22: 34, 32: 22, 42: 70, 52: 70,
  62: 32, 63: 32, 64: 32, 65: 22, 66: 32, 67: 32,
  68: 32, 69: 32, 70: 32, 71: 22, 72: 32, 73: 32,
  74: 32, 75: 32, 76: 32, 77: 22, 78: 32, 79: 32,
  80: 19, 81: 15, 82: 15, 83: 15, 84: 16, 85: 11,
};
const DEFAULT_MEMBERS = 16; // チームグループ等、未記載の既定人数

// ===== ツリー構築（SEED_FOLDERS / SEED_GROUPS → folder/group ツリー） =====

const esc = (s: string) => s;

// フォルダ id → 直下のグループ。
const groupsByFolder = new Map<number, SeedGroup[]>();
SEED_GROUPS.forEach((g) => {
  const list = groupsByFolder.get(g.folderId) ?? [];
  list.push(g);
  groupsByFolder.set(g.folderId, list);
});
// 親フォルダ id → 子フォルダ。
const foldersByParent = new Map<number | null, SeedFolder[]>();
SEED_FOLDERS.forEach((f) => {
  const list = foldersByParent.get(f.parentId) ?? [];
  list.push(f);
  foldersByParent.set(f.parentId, list);
});

// フォルダ名から配色キーを決める（ざっくり分類）。
function folderStyle(path: string[]): GroupStyleKey {
  const joined = path.join("/");
  if (joined.includes("サバリ")) return "sabari";
  if (joined.includes("結束")) return "kessoku";
  if (
    joined.includes("ハッカソン") ||
    joined.includes("夏ハ") ||
    joined.includes("新ハ") ||
    joined.includes("チー開") ||
    joined.includes("イベント") ||
    joined.includes("合宿")
  )
    return "event";
  if (joined.includes("熱中")) return "necchu";
  return "posse";
}

// 定例グループ（regular）判定。元HTML で定例に直書きされていたもの（MU / 横もく / POSSE①②③ /
// サバリ系 / HBS 等の「継続的に活動するグループ」）に対応する名前だけを定例にする。
// それ以外（ハッカソン・夏ハ・チー開・合宿・各種イベント・インターン募集・DX・課題サポート・
// HarborS・フェス・道場・入学式・バケ・ウェルパ 等）は臨時イベント扱い。
function isRegularGroup(name: string): boolean {
  return (
    /横もく/.test(name) ||
    /^POSSE[①②③]/.test(name) || // POSSE①/②/③
    /MU/.test(name) || // 各 MU（熱中①②③MU / 結束MU前半・後半）
    /サバリ/.test(name) ||
    /本部&代表/.test(name) ||
    /プロダクトビジネス|選択カリキュラム|卒業制作/.test(name) || // カリキュラム系
    /結束全体/.test(name) ||
    /就活/.test(name)
  );
}

// グループのダミー期間（"YYYY/MM/DD"）。シードに期間カラムが無いため機械的に付与する。
//   定例（regular） … 年度通期（2026/04/01 〜 2027/03/31）
//   臨時（event）   … グループ id から決定的に散らした短期イベント期間
// 検索UIの動作確認用のダミー値（実データ化時は periods / 活動期間カラムから算出する想定）。
const REG_PERIOD: [string, string] = ["2026/04/01", "2027/03/31"];
const EVENT_PERIODS: [string, string][] = [
  ["2026/06/10", "2026/07/15"],
  ["2026/07/20", "2026/08/31"],
  ["2026/08/25", "2026/10/31"],
  ["2026/09/01", "2026/11/30"],
  ["2026/10/10", "2026/12/20"],
  ["2026/05/01", "2026/06/30"],
];
function groupPeriod(seedId: number, type: GroupType): [string, string] {
  if (type === "regular") return REG_PERIOD;
  return EVENT_PERIODS[seedId % EVENT_PERIODS.length];
}

// グループ 1 件を GroupNode に変換する。
function toGroupNode(g: SeedGroup, folderPath: string[]): GroupNode {
  const style: GroupStyleKey = g.archived ? "archive" : folderStyle(folderPath);
  // タグはフォルダの最後の意味のある名前（クラス①②③など）か、グループ名の接頭辞。
  const tag = folderPath[folderPath.length - 1] ?? "グループ";
  const type: GroupType = isRegularGroup(g.name) ? "regular" : "event";
  const [from, to] = groupPeriod(g.id, type);
  return {
    kind: "group",
    id: "g" + g.id,
    style,
    tag,
    name: g.name,
    desc: `${folderPath.join(" › ")} のグループです。`,
    members: MEMBERS[g.id] ?? DEFAULT_MEMBERS,
    from,
    to,
    href: "#", // 詳細ページ未作成のためプレースホルダ
    type,
    viewOnly: g.archived,
    unread: false,
  };
}

// フォルダ 1 件を FolderNode に変換する（配下を再帰構築）。
//   includeArchived=false … archived なフォルダ／グループを除外する
//   visibleGroupIds       … 指定時は「その id のグループ」だけを残す（自分が見れるものだけ）
function buildFolder(
  folder: SeedFolder,
  parentPath: string[],
  includeArchived: boolean,
  isTop: boolean,
  visibleGroupIds: Set<number> | null,
): FolderNode | null {
  const path = parentPath.concat(folder.name);

  // 配下のグループ。visibleGroupIds 指定時は自分が見れるものだけに絞る。
  const childGroups = (groupsByFolder.get(folder.id) ?? [])
    .filter((g) => includeArchived || !g.archived)
    .filter((g) => !visibleGroupIds || visibleGroupIds.has(g.id))
    .map((g) => toGroupNode(g, path));

  // 配下のフォルダ（再帰）。
  const childFolders = (foldersByParent.get(folder.id) ?? [])
    .filter((f) => includeArchived || !f.archived)
    .map((f) => buildFolder(f, path, includeArchived, false, visibleGroupIds))
    .filter((n): n is FolderNode => n !== null);

  const children: TreeNode[] = [...childFolders, ...childGroups];
  // 中身が空のフォルダは出さない。
  if (children.length === 0) return null;

  return {
    kind: "folder",
    id: "f" + folder.id,
    name: folder.name,
    desc: `${esc(path.join(" › "))}`,
    children,
    top: isTop,
  };
}

// ルート（2026, id=1）の直下を最上位フォルダ群として組み立てる（本部生の groups 用）。
//   includeArchived … アーカイブを含めるか
//   visibleGroupIds … 自分が見れるグループに絞るか（null で絞らない）
function buildTree(
  includeArchived: boolean,
  visibleGroupIds: Set<number> | null,
): TreeNode[] {
  const rootChildren = foldersByParent.get(1) ?? [];
  return rootChildren
    .filter((f) => includeArchived || !f.archived)
    .map((f) => buildFolder(f, [], includeArchived, true, visibleGroupIds))
    .filter((n): n is FolderNode => n !== null);
}

// ===== POSSE 生として一覧に出すグループ id（ダミーデータとして明示指定）=====
// ペルソナ（熱中③ サバリ&本部）の POSSE 生ビューに並べるグループを、ここで直接列挙する。
// 方針（ダミーデータ側で調整）:
//   ・クラス①②③ で分かれるグループは ③ のものだけを入れる
//   ・ハッカソン等のチーム（A/B/C）は A のものだけを入れる
//   ・クラス識別の無い全体・共通グループ（フェス/道場/HarborS/横もく/各全体 等）はそのまま入れる
// 対応するシード group id（08_groups.sql）:
//   共通        : 1 POSSEフェス / 2 POSSE道場 / 3 HarborS / 4 夏ハ全体 / 5 チー開合宿 /
//                 6 commune / 7 Job / 19 横もく
//   ハッカソン全体: 32 新ハ7.5全体 / 42 夏ハ熱中全体 / 52 チー開全体
//   ③ チームA   : 39 新ハ7.5③A / 49 夏ハ③A / 59 チー開③A
//   ③ クラス    : 74 POSSE③ / 75 熱中③MU / 76 課題サポート③ / 78 HarborSウィーク③ / 79 夏のDX③ /
//                 83 熱中③サバリ&本部
//   サバリ共通  : 80 熱中サバリ全体 / 84 熱中本部&代表
const POSSE_VIEW_GROUP_IDS = new Set<number>([
  1, 2, 3, 4, 5, 6, 7, 19, // 共通
  32, 42, 52, // ハッカソン全体
  39, 49, 59, // ③ チームA
  74, 75, 76, 78, 79, 83, // ③ クラス
  80, 84, // サバリ共通
]);

// ===== POSSE 生として：指定したグループを「定例 / 臨時」の2セクションに（フォルダなし横並び） =====
// 元HTML の posseGroups（sec('定例グループ', ...), sec('臨時イベント', ...)）に相当。
// 表示対象は POSSE_VIEW_GROUP_IDS（アーカイブは含めない）。
function buildPosseSections(): TreeNode[] {
  // 対象グループを、所属フォルダのパス付きで集める（タグ・配色のため）。
  const visible: GroupNode[] = [];
  (function walk(parentId: number | null, path: string[]) {
    (foldersByParent.get(parentId) ?? []).forEach((f) => {
      const p = parentId === null ? [] : path.concat(f.name); // ルート 2026 は名前に含めない
      (groupsByFolder.get(f.id) ?? [])
        .filter((g) => !g.archived && POSSE_VIEW_GROUP_IDS.has(g.id))
        .forEach((g) => visible.push(toGroupNode(g, p)));
      walk(f.id, p);
    });
  })(null, []);

  const regular = visible.filter((g) => g.type === "regular");
  const events = visible.filter((g) => g.type === "event");

  const sections: SectionNode[] = [];
  if (regular.length > 0) {
    sections.push({
      kind: "section",
      id: "sec-regular",
      name: "定例グループ",
      desc: "毎週・継続的に活動するグループ",
      children: regular,
    });
  }
  if (events.length > 0) {
    sections.push({
      kind: "section",
      id: "sec-event",
      name: "臨時イベント",
      desc: "期間限定で開催されるイベント・特別なグループ",
      children: events,
    });
  }
  return sections;
}

// 本部生として：シードのフォルダ階層そのまま（全グループ、アーカイブ除外）。
const hqGroupsTree = buildTree(false, null);
// POSSE 生として：定例 / 臨時の 2 セクション（自分が見れるグループを横並び）。
const posseGroupsSections = buildPosseSections();

// アーカイブタブ = 「年度（2026）」フォルダをトップに、アーカイブされた枝だけを残す。
// 自分が見れるかどうかに関わらず、アーカイブは年度スタートで辿れるようにする。
// グループタブと同じフォルダ id（f7 等）が両ツリーに現れると NODE の索引が衝突するため、
// アーカイブ側のノード id には "a:" を前置して分離する（フォルダを開く/パンくずの誤解決を防ぐ）。
function buildArchiveTree(): TreeNode[] {
  function prune(node: TreeNode): TreeNode | null {
    if (node.kind === "group") {
      return node.viewOnly ? { ...node, id: "a:" + node.id } : null; // アーカイブのみ残す
    }
    if (node.kind === "section") return null; // アーカイブは folder/group のみ
    const kept = node.children
      .map(prune)
      .filter((n): n is TreeNode => n !== null);
    if (kept.length === 0) return null;
    return { ...node, id: "a:" + node.id, children: kept };
  }
  const prunedTop = buildTree(true, null)
    .map(prune)
    .filter((n): n is TreeNode => n !== null);
  if (prunedTop.length === 0) return [];
  const yearFolder: FolderNode = {
    kind: "folder",
    id: "a:year2026",
    name: "2026",
    desc: "2026 年度のアーカイブ",
    children: prunedTop,
    top: true,
  };
  return [yearFolder];
}

const archiveTree = buildArchiveTree();

// ===== ツリー束 =====
// posse … 自分が見れるグループを定例/臨時で横並び（フォルダなし）
// hq    … フォルダ階層そのまま（全グループ）
// archive … 年度始まりのアーカイブ階層（両モード共通）
export const TREES: Record<GroupMode, GroupTree> = {
  posse: { groups: posseGroupsSections, archive: archiveTree },
  hq: { groups: hqGroupsTree, archive: archiveTree },
};

// ===== ユーティリティ（元HTML leaves / countGroups / NODE） =====

// 配下のグループ（葉）をすべて集める。
//   trail = 通ってきたフォルダ名の配列（カードの所属パス表示に使う）
//   ids   = 通ってきたフォルダの id 配列（検索のターム絞り込みに使う）
//   ※ section はフォルダではないので trail/ids には積まない（元HTML と同じ）。
export type GroupLeaf = { node: GroupNode; trail: string[]; ids: string[] };

export function leaves(
  nodes: TreeNode[],
  trail: string[] = [],
  ids: string[] = [],
): GroupLeaf[] {
  return nodes.flatMap((n) => {
    if (n.kind === "group") return [{ node: n, trail, ids }];
    if (n.kind === "section") return leaves(n.children, trail, ids);
    return leaves(n.children, trail.concat(n.name), ids.concat(n.id));
  });
}

// 配下のグループ件数。
export const countGroups = (nodes: TreeNode[]): number => leaves(nodes).length;

// id → ノードの索引（フォルダを開く / パンくずで名前を引く）。
export const NODE = new Map<string, TreeNode>();
(function index(list: TreeNode[]) {
  list.forEach((n) => {
    NODE.set(n.id, n);
    if (n.kind !== "group") index(n.children);
  });
})(Object.values(TREES).flatMap((t) => t.groups.concat(t.archive)));
