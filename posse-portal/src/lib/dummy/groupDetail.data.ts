// lib/dummy/groupDetail.data.ts
// グループ詳細画面（/group/detail?id=...）の表示用ダミーデータと型。
//
// 元HTML（グループ詳細のモック）の GROUP_DATA を写した暫定データ。
// バックエンド接続前の代用で、将来は repository（groups / user_groups / profiles / notices …）
// に差し替える想定。
//
// このファイルは Issue D1 の範囲（ページ構成と基本情報）に必要な分だけを定義する:
//   - グループの基本情報（名前・タグ・種別・色・サブタイトル・説明・人数・期間）
//   - メンバーの最小情報（D2 のメンバー一覧で使う。D1 では人数表示のみで利用）
// やること（tasks）/ お知らせ（notices）/ コメントは D3〜D5 で順次追加する。

// グループの配色（元HTML COLOR）。カードやハッシュタグ・ヒーロー背景の色面に使う。
export type GroupColor = {
  // 文字色（濃いアクセント）。
  fg: string;
  // 背景の淡い色面（tint）。
  tint: string;
};

// グループに所属するメンバー 1 人（元HTML members[]）。
// D1 では memberCount の表示にのみ使うが、D2（メンバー一覧）でそのまま利用できる形にしておく。
export type GroupMember = {
  name: string;
  // 所属 POSSE（例: "③"）。
  posse: string;
  // 期生（例: "4.0期生"）。
  term: string;
  // そのグループに対する編集（投稿）権限があるか。
  canEdit?: boolean;
};

// グループ詳細 1 件（元HTML GROUP_DATA[id]）。
// ※ D1 の範囲。tasks / notices は D3〜D5 で追加する。
export type GroupDetail = {
  // 表示名（例: "MU"）。
  name: string;
  // ハッシュタグ表示に使う名前（元HTML tag）。
  tag: string;
  // 種別ラベル（例: "定例グループ" / "臨時イベント"）。
  type: string;
  // 配色。
  color: GroupColor;
  // ヒーロー背景に敷く画像のパス（public 配下）。無ければ色面にフォールバック。
  img: string;
  // ヒーロー下に出すサブタイトル（例: "熱中ターム ③ ・ 定例グループ"）。
  subtitle: string;
  // 「グループについて」の説明文。
  desc: string;
  // 閲覧できる総人数（元HTML memberCount）。
  memberCount: number;
  // 活動・開催期間（"YYYY/MM/DD"）。
  from: string;
  to: string;
  // 登録済みのメンバー（D2 で全員分に展開する。D1 では人数表示が主）。
  members: GroupMember[];
};

// 配色（元HTML COLOR / 既存の groupList STYLE と色味をそろえる）。
const COLOR = {
  // MU（熱中系・水色）。
  mu: { fg: "#0F5FA8", tint: "#BFE7FA" } satisfies GroupColor,
  // 臨時サバリ系（アンバー）。
  tmpSabari: { fg: "#8A6500", tint: "#FFE6A8" } satisfies GroupColor,
};

// グループ詳細データ（id → 詳細）。元HTML の ?id=mu / ?id=event-dx に対応。
export const GROUP_DETAIL: Record<string, GroupDetail> = {
  // ===== MU（定例グループ） =====
  mu: {
    name: "MU",
    tag: "MU",
    type: "定例グループ",
    color: COLOR.mu,
    img: "/group/mu.jpg",
    subtitle: "熱中ターム ③ ・ 定例グループ",
    desc: "POSSE③ 熱中タームの定例ミーティング（MU）に関するグループです。毎週の活動内容・課題・Zoom情報などがここで共有されます。欠席連絡や質問は、各回のお知らせに紐づくスレッドで行ってください。",
    memberCount: 48,
    from: "2026/04/01",
    to: "2027/03/31",
    members: [
      { name: "佐藤大介", posse: "③", term: "4.0期生", canEdit: true },
      { name: "高橋陽子", posse: "③", term: "4.0期生", canEdit: true },
      { name: "田中美咲", posse: "③", term: "4.0期生" },
      { name: "鈴木一郎", posse: "③", term: "4.0期生" },
      { name: "伊藤健太", posse: "③", term: "4.0期生" },
      { name: "渡辺さくら", posse: "③", term: "4.0期生" },
    ],
  },

  // ===== 夏のDX（臨時イベント） =====
  "event-dx": {
    name: "夏のDX",
    tag: "夏のDX",
    type: "臨時イベント",
    color: COLOR.tmpSabari,
    img: "/group/dx.jpg",
    subtitle: "臨時イベント ・ サバリ系",
    desc: "夏季に開催される臨時イベント「夏のDX」の運営用グループです。参加登録、集金、当日の案内など、イベントに関する連絡はすべてここで行われます。イベント終了後はアーカイブに移動します。",
    memberCount: 18,
    from: "2026/08/10",
    to: "2026/10/15",
    members: [
      { name: "山田花子", posse: "③", term: "4.0期生", canEdit: true },
      { name: "佐藤大介", posse: "③", term: "4.0期生" },
      { name: "高橋陽子", posse: "③", term: "4.0期生" },
      { name: "中村優", posse: "②", term: "3.5期生" },
      { name: "小林綾", posse: "②", term: "3.5期生" },
      { name: "石川舞", posse: "①", term: "3.0期生" },
    ],
  },
};

// id から詳細を取得する（未定義なら undefined）。ルート/コンポーネントで not-found 判定に使う。
export function getGroupDetail(id: string | undefined): GroupDetail | undefined {
  if (!id) return undefined;
  return GROUP_DETAIL[id];
}

// メンバー一覧の表示用に、登録済みメンバーへダミー名を足して memberCount 人分そろえる
// （元HTML fullMembers()）。本番では実データを全員分渡すので、この関数は不要になる。
const DUMMY_FAMILY = [
  "青木", "井上", "上田", "遠藤", "大野", "岡田", "加藤", "川口", "木村", "熊谷",
  "近藤", "斎藤", "清水", "杉山", "関", "竹内", "千葉", "堤", "内藤", "西村",
  "野口", "橋本", "原田", "藤井", "松本", "三浦", "宮崎", "村上", "森田", "安田",
  "山口", "横山", "吉田", "和田",
];
const DUMMY_GIVEN = [
  "翔", "結衣", "蓮", "葵", "陸", "美月", "大和", "紬", "悠斗", "凛",
  "颯", "莉子", "樹", "琴音", "拓海", "彩", "駿", "千尋", "航", "愛",
];
const DUMMY_POSSE = ["①", "②", "③"];
const DUMMY_TERM = ["3.0期生", "3.5期生", "4.0期生"];

export function fullMembers(group: GroupDetail): GroupMember[] {
  const out = group.members.slice();
  for (let i = 0; out.length < group.memberCount; i++) {
    out.push({
      name:
        DUMMY_FAMILY[(i * 7) % DUMMY_FAMILY.length] +
        DUMMY_GIVEN[(i * 3) % DUMMY_GIVEN.length],
      posse: DUMMY_POSSE[i % DUMMY_POSSE.length],
      term: DUMMY_TERM[i % DUMMY_TERM.length],
    });
  }
  return out;
}
