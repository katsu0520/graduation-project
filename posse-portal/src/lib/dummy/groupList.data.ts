// lib/dummy/groupList.data.ts
// グループ一覧画面（/group）の表示用ツリーデータと型・ヘルパ。
// 元HTML の <script> 内データ（STYLE / posseGroups / posseArchive / hqGroups / hqArchive / TREES）と
// ユーティリティ（leaves / countGroups / NODE インデックス）を TypeScript へ移植したもの。
//
// バックエンド接続前の暫定ダミー。将来は groups / folders テーブル由来のツリーへ差し替える想定。
//
// ツリーのノードは 3 種類:
//   group   : グループ 1 件（カードで表示）
//   section : 「定例グループ」「臨時イベント」などの見出し付きグループ束
//   folder  : フォルダ（開くと配下へ潜る）
//
// 画像は public 配下 /group/<key>.jpg に置くとカード上部に表示される（無ければ色面）。

// ===== 基本の種別・列挙 =====

// 表示モード（POSSE 生として / 本部生として）。
export type GroupMode = "posse" | "hq";

// タブ（通常グループ / アーカイブ）。
export type GroupTab = "groups" | "archive";

// グループの種別（定例グループ系 / 臨時イベント系）。検索の「種別」絞り込みで使用。
export type GroupType = "regular" | "event";

// STYLE のキー（カードの配色）。
export type GroupStyleKey =
  | "mu"
  | "yokomoku"
  | "hbs"
  | "sabari"
  | "posse"
  | "tmpHq"
  | "tmpSabari"
  | "archive";

// ===== ノードの型 =====

// グループ 1 件（元HTML の G() が返す形）。
export type GroupNode = {
  kind: "group";
  id: string;
  style: GroupStyleKey;
  tag: string;
  name: string;
  desc: string;
  members: number;
  from?: string; // "YYYY/MM/DD"
  to?: string; // "YYYY/MM/DD"
  href: string;
  type: GroupType;
  // 任意: 未読ドット / 閲覧のみバッジ / 画像キー（STYLE 名以外の画像を使うとき）。
  unread?: boolean;
  viewOnly?: boolean;
  img?: string;
};

// 見出し付きグループ束（元HTML の sec()）。children は group か（本部の）section。
export type SectionNode = {
  kind: "section";
  id: string;
  name: string;
  desc: string;
  children: TreeNode[];
};

// フォルダ（元HTML の fol()）。開くと children へ潜る。
export type FolderNode = {
  kind: "folder";
  id: string;
  name: string;
  desc: string;
  children: TreeNode[];
  // 最上位フォルダかどうか（カードの見た目を濃い色にする）。
  top?: boolean;
  // ターム用チップを検索に追加するフォルダ（熱中ターム①②③ などの子チップ）。
  termChips?: boolean;
};

export type TreeNode = GroupNode | SectionNode | FolderNode;

// モード別のツリー（groups / archive）。
export type GroupTree = { groups: TreeNode[]; archive: TreeNode[] };

// ===== 配色（元HTML STYLE） =====

export const STYLE: Record<GroupStyleKey, { fg: string; tint: string }> = {
  // 定例グループ：MU / 横もく / HBS / サバリ系 / POSSE … 5 色
  mu: { fg: "#0F5FA8", tint: "#BFE7FA" }, // 水色
  yokomoku: { fg: "#1F7A56", tint: "#CDEFDD" }, // 緑
  hbs: { fg: "#5B6B7C", tint: "#DEE4EB" }, // 灰色
  sabari: { fg: "#5F45B8", tint: "#DDD3FA" }, // 紫
  posse: { fg: "#A8452A", tint: "#F4B7A5" }, // オレンジ
  // 臨時グループ：本部系 / サバリ系 … 2 色
  tmpHq: { fg: "#A8336A", tint: "#F8CFE0" }, // ピンク
  tmpSabari: { fg: "#8A6500", tint: "#FFE6A8" }, // 黄色
  // アーカイブ（閲覧のみ）は淡いグレー
  archive: { fg: "#5B6B7C", tint: "#E4ECF3" },
};

// 定例グループの既定期間（元HTML REG_PERIOD）。
const REG_PERIOD: [string, string] = ["2026/04/01", "2027/03/31"];

const D_REG = "毎週・継続的に活動するグループ";
const D_TMP = "期間限定で開催されるイベント・特別なグループ";

// ===== ノード生成ヘルパ（元HTML G / sec / fol / A） =====

type GroupOpt = Partial<
  Pick<GroupNode, "unread" | "viewOnly" | "img" | "type">
>;

// グループ 1 件（元HTML G）。type は section 側で後から補完する（単独生成時は event 既定）。
function G(
  id: string,
  style: GroupStyleKey,
  tag: string,
  name: string,
  desc: string,
  members: number,
  period: [string, string],
  opt: GroupOpt = {},
): GroupNode {
  return {
    kind: "group",
    id,
    style,
    tag,
    name,
    desc,
    members,
    from: period[0],
    to: period[1],
    href: "#", // 詳細ページ未作成のためプレースホルダ（元HTML は detail.html?id=）
    type: opt.type ?? "event",
    ...opt,
  };
}

// 見出し付きグループ束（元HTML sec）。配下 group に種別を補完する。
function sec(
  id: string,
  name: string,
  desc: string,
  children: TreeNode[],
): SectionNode {
  const type: GroupType = name === "定例グループ" ? "regular" : "event";
  children.forEach((c) => {
    if (c.kind === "group") c.type = c.type ?? type;
  });
  return { kind: "section", id, name, desc, children };
}

// フォルダ（元HTML fol）。
function fol(
  id: string,
  name: string,
  desc: string,
  children: TreeNode[],
  opt: Partial<Pick<FolderNode, "top" | "termChips">> = {},
): FolderNode {
  return { kind: "folder", id, name, desc, children, ...opt };
}

// アーカイブのグループ 1 件（元HTML A）。閲覧のみ・淡色固定。
function A(
  id: string,
  name: string,
  desc: string,
  members: number,
  from: string,
  to: string,
  type: GroupType = "event",
): GroupNode {
  return G(id, "archive", "アーカイブ", name, desc, members, [from, to], {
    viewOnly: true,
    type,
  });
}

// ===== POSSE 生として：通常グループ（フォルダなし） =====

const posseGroups: TreeNode[] = [
  sec("s-reg", "定例グループ", D_REG, [
    G(
      "mu",
      "mu",
      "MU",
      "MU",
      "ミートアップ（月曜開催）の情報や参加申し込みはこちら。",
      48,
      REG_PERIOD,
      { unread: true },
    ),
    G(
      "yokomoku",
      "yokomoku",
      "横もく",
      "横もく",
      "同期チームでのカリキュラムの情報をまとめています。",
      24,
      REG_PERIOD,
    ),
    G(
      "posse3",
      "posse",
      "POSSE③",
      "POSSE③",
      "POSSE③全体への連絡・イベントの案内をお届けします。",
      63,
      REG_PERIOD,
      { unread: true, img: "posse3" },
    ),
    G(
      "hbs",
      "hbs",
      "HBS",
      "HBS関連",
      "ビジネス・マーケティングに関する活動の情報をお届けします。",
      31,
      REG_PERIOD,
    ),
    G(
      "sabari3",
      "sabari",
      "③サバリ",
      "③サバリ",
      "③のサバリ（運営メンバー）向けの連絡・共有の場です。",
      9,
      REG_PERIOD,
    ),
    G(
      "culture3",
      "sabari",
      "③カルチャー局",
      "③カルチャー局",
      "③カルチャー局の企画・活動の連絡をまとめています。",
      7,
      REG_PERIOD,
      { img: "culture3" },
    ),
  ]),
  sec("s-tmp", "臨時イベント", D_TMP, [
    G(
      "natsuha",
      "tmpHq",
      "夏ハッカソン",
      "夏ハッカソン",
      "チームでプロダクトを作る5日間！初心者も大歓迎です。",
      45,
      ["2026/08/25", "2026/10/31"],
      { img: "natsuha" },
    ),
    G(
      "natsuha-ops",
      "tmpHq",
      "夏ハッカソン",
      "夏ハ運営",
      "夏ハッカソンの運営メンバー向け連絡・タスク共有の場です。",
      12,
      ["2026/08/01", "2026/10/31"],
      { img: "natsuha-ops" },
    ),
    G(
      "natsuha-c",
      "tmpHq",
      "夏ハッカソン",
      "夏ハッカソンチームC",
      "チームCの進捗・成果物・メンバー連絡をまとめます。",
      6,
      ["2026/08/25", "2026/10/31"],
      { img: "natsuha-c" },
    ),
    G(
      "event-dx",
      "tmpSabari",
      "夏のDX",
      "夏のDX",
      "DX推進をテーマにした夏の特別プログラムの案内です。",
      18,
      ["2026/08/10", "2026/10/15"],
      { img: "dx" },
    ),
    G(
      "dojo",
      "tmpHq",
      "POSSE道場",
      "POSSE道場",
      "スキルアップのための勉強会・演習の情報をお届けします。",
      52,
      ["2026/07/01", "2026/12/31"],
      { img: "dojo" },
    ),
  ]),
];

// ===== POSSE 生として：アーカイブ（フェーズ別フォルダ） =====

const posseArchive: TreeNode[] = [
  fol(
    "ar-ph12",
    "フェーズ1・2（1年生）",
    "1年生のときのグループ",
    [
      A(
        "ar-p12-ori",
        "新入生オリエンテーション2024",
        "入塾直後のオリエンテーションの資料・連絡をまとめたグループです。",
        52,
        "2024/04/01",
        "2024/05/31",
      ),
      A(
        "ar-p12-mu",
        "MU（2024年度）",
        "ミートアップの情報をまとめていたグループです。",
        44,
        "2024/04/01",
        "2025/03/31",
        "regular",
      ),
    ],
    { top: true },
  ),
  fol(
    "ar-ph34",
    "フェーズ3・4（2年生）",
    "2年生のときのグループ",
    [
      A(
        "ar-p34-team",
        "チーム開発2025本戦",
        "チーム開発の本戦に向けた連絡・発表資料のグループです。",
        38,
        "2025/10/01",
        "2026/02/28",
      ),
      A(
        "ar-p34-ws",
        "春のワークショップ",
        "春のワークショップの資料と成果物をまとめています。",
        21,
        "2026/03/15",
        "2026/05/10",
      ),
      A(
        "ar-p34-mu",
        "MU（2025年度）",
        "ミートアップの情報をまとめていたグループです。",
        41,
        "2025/04/01",
        "2026/03/31",
        "regular",
      ),
    ],
    { top: true },
  ),
  fol(
    "ar-ph56",
    "フェーズ5・6（3年生）",
    "3年生のときのグループ",
    [
      A(
        "ar-p56-camp",
        "夏合宿2026",
        "夏合宿の資料・写真・振り返りをまとめたグループです。",
        40,
        "2026/07/20",
        "2026/08/31",
      ),
      A(
        "ar-p56-hack",
        "新人歓迎ハッカソン",
        "新人向けに開催した短期ハッカソンの記録です。",
        33,
        "2026/06/10",
        "2026/07/15",
      ),
      A(
        "ar-p56-int",
        "サマーインターン説明会",
        "インターン説明会の案内資料と質疑応答の記録です。",
        27,
        "2026/06/01",
        "2026/07/05",
      ),
      A(
        "ar-p56-shin",
        "新歓イベント運営",
        "新歓イベントの運営メンバー向けグループです。",
        15,
        "2026/03/01",
        "2026/04/30",
      ),
    ],
    { top: true },
  ),
];

// ===== 本部生として：グループ（熱中/結束 → クラス → セクション） =====

// クラス（① ② ③ / フェーズ5・6 等）フォルダ。
const hqClass = (id: string, name: string, groups: TreeNode[]): FolderNode =>
  fol(id, name, "定例グループ・臨時イベント", groups);

const hqGroups: TreeNode[] = [
  fol(
    "hq-necchu",
    "熱中ターム",
    "① ② ③ のグループ",
    [
      hqClass("hn1", "①", [
        sec("hn1-reg", "定例グループ", D_REG, [
          G(
            "hn1-mu",
            "mu",
            "MU",
            "MU",
            "ミートアップ（月曜開催）の情報や参加申し込みはこちら。",
            36,
            REG_PERIOD,
          ),
          G(
            "hn1-yk",
            "yokomoku",
            "横もく",
            "横もく",
            "同期チームでのカリキュラムの情報をまとめています。",
            20,
            REG_PERIOD,
          ),
          G(
            "hn1-hbs",
            "hbs",
            "HBS",
            "HBS関連",
            "ビジネス・マーケティングに関する活動の情報をお届けします。",
            25,
            REG_PERIOD,
          ),
        ]),
        sec("hn1-tmp", "臨時イベント", D_TMP, [
          G(
            "hn1-dojo",
            "tmpHq",
            "POSSE道場",
            "POSSE道場",
            "スキルアップのための勉強会・演習の情報をお届けします。",
            41,
            ["2026/07/01", "2026/12/31"],
            { img: "dojo" },
          ),
        ]),
      ]),
      hqClass("hn2", "②", [
        sec("hn2-reg", "定例グループ", D_REG, [
          G(
            "hn2-mu",
            "mu",
            "MU",
            "MU",
            "ミートアップ（月曜開催）の情報や参加申し込みはこちら。",
            42,
            REG_PERIOD,
          ),
          G(
            "hn2-hbs",
            "hbs",
            "HBS",
            "HBS関連",
            "ビジネス・マーケティングに関する活動の情報をお届けします。",
            28,
            REG_PERIOD,
          ),
        ]),
        sec("hn2-tmp", "臨時イベント", D_TMP, [
          G(
            "hn2-hack",
            "tmpHq",
            "新歓ハッカソン",
            "新歓ハッカソン",
            "新入生向けに開催する短期ハッカソンの情報です。",
            30,
            ["2026/09/01", "2026/11/30"],
          ),
        ]),
      ]),
      // ③ は posseGroups を流用し、id を "hn3-" で前置して重複を避ける。
      hqClass(
        "hn3",
        "③",
        posseGroups.map((s) => ({ ...s, id: "hn3-" + s.id }) as SectionNode),
      ),
    ],
    { top: true, termChips: true },
  ),
  fol(
    "hq-kessoku",
    "結束ターム",
    "フェーズ5・6 ／ フェーズ7・8 のグループ",
    [
      hqClass("hk56", "フェーズ5・6", [
        sec("hk56-reg", "定例グループ", D_REG, [
          G(
            "hk56-mu",
            "mu",
            "MU",
            "MU",
            "ミートアップ（月曜開催）の情報や参加申し込みはこちら。",
            38,
            REG_PERIOD,
          ),
          G(
            "hk56-yk",
            "yokomoku",
            "横もく",
            "横もく",
            "同期チームでのカリキュラムの情報をまとめています。",
            19,
            REG_PERIOD,
          ),
        ]),
        sec("hk56-tmp", "臨時イベント", D_TMP, [
          G(
            "hk56-camp",
            "tmpHq",
            "結束合宿",
            "結束合宿",
            "結束タームの合宿の案内・しおり・持ち物をまとめています。",
            34,
            ["2026/10/10", "2026/11/20"],
          ),
        ]),
      ]),
      hqClass("hk78", "フェーズ7・8", [
        sec("hk78-reg", "定例グループ", D_REG, [
          G(
            "hk78-mu",
            "mu",
            "MU",
            "MU",
            "ミートアップ（月曜開催）の情報や参加申し込みはこちら。",
            33,
            REG_PERIOD,
          ),
          G(
            "hk78-hbs",
            "hbs",
            "HBS",
            "HBS関連",
            "ビジネス・マーケティングに関する活動の情報をお届けします。",
            22,
            REG_PERIOD,
          ),
        ]),
        sec("hk78-tmp", "臨時イベント", D_TMP, [
          G(
            "hk78-job",
            "tmpSabari",
            "JOB交流会",
            "JOB交流会",
            "企業の方との交流会の日程・参加方法をお知らせします。",
            29,
            ["2026/11/01", "2027/01/31"],
          ),
        ]),
      ]),
    ],
    { top: true },
  ),
];

// ===== 本部生として：アーカイブ（ターム → フェーズ → カテゴリ → グループ） =====

function archiveCategories(prefix: string, label: string): TreeNode[] {
  return [
    fol(prefix + "-summer", "2026年 夏のイベント", label + " の夏のイベント", [
      A(
        prefix + "-g1",
        label + " 夏合宿2026",
        "夏合宿の資料・写真・振り返りをまとめたグループです。",
        40,
        "2026/07/20",
        "2026/08/31",
      ),
      A(
        prefix + "-g2",
        label + " 新人歓迎ハッカソン",
        "新人向けに開催した短期ハッカソンの記録です。",
        33,
        "2026/06/10",
        "2026/07/15",
      ),
    ]),
    fol(prefix + "-spring", "2026年 春のイベント", label + " の春のイベント", [
      A(
        prefix + "-g3",
        label + " 新歓イベント運営",
        "新歓イベントの運営メンバー向けグループです。",
        15,
        "2026/03/01",
        "2026/04/30",
      ),
    ]),
    fol(
      prefix + "-regular",
      "2025年度 定例グループ",
      label + " の定例グループ",
      [
        A(
          prefix + "-g4",
          label + " MU",
          "ミートアップの情報をまとめていたグループです。",
          36,
          "2025/04/01",
          "2026/03/31",
          "regular",
        ),
        A(
          prefix + "-g5",
          label + " 横もく",
          "カリキュラムの情報をまとめていたグループです。",
          20,
          "2025/04/01",
          "2026/03/31",
          "regular",
        ),
      ],
    ),
  ];
}

const phaseFolder = (id: string, name: string, label: string): FolderNode =>
  fol(id, name, label + " のアーカイブ", archiveCategories(id, label));

const hqArchive: TreeNode[] = [
  fol(
    "ar-necchu",
    "熱中ターム",
    "①〜③ のアーカイブ",
    [
      phaseFolder("ne1", "①", "熱中①"),
      phaseFolder("ne2", "②", "熱中②"),
      phaseFolder("ne3", "③", "熱中③"),
    ],
    { top: true, termChips: true },
  ),
  fol(
    "ar-kessoku",
    "結束ターム",
    "フェーズ5〜8 のアーカイブ",
    [
      phaseFolder("ke56", "フェーズ5・6", "結束フェーズ5・6"),
      phaseFolder("ke78", "フェーズ7・8", "結束フェーズ7・8"),
    ],
    { top: true },
  ),
];

// ===== ツリー束（元HTML TREES） =====

export const TREES: Record<GroupMode, GroupTree> = {
  posse: { groups: posseGroups, archive: posseArchive },
  hq: { groups: hqGroups, archive: hqArchive },
};

// ===== ユーティリティ（元HTML leaves / countGroups / NODE） =====

// 配下のグループ（葉）をすべて集める。
//   trail = 通ってきたフォルダ名の配列（カードの所属パス表示に使う）
//   ids   = 通ってきたフォルダの id 配列（検索のターム絞り込みに使う）
export type GroupLeaf = { node: GroupNode; trail: string[]; ids: string[] };

export function leaves(
  nodes: TreeNode[],
  trail: string[] = [],
  ids: string[] = [],
): GroupLeaf[] {
  return nodes.flatMap((n) =>
    n.kind === "group"
      ? [{ node: n, trail, ids }]
      : leaves(
          n.children,
          trail.concat(n.name),
          n.kind === "folder" ? ids.concat(n.id) : ids,
        ),
  );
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
