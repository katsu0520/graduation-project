// ホーム「今週のおすすめ」の表示データ。
// PC の RecommendationSection と SP の HeroSlider（ヒーロースライダー内のおすすめスライド）で
// 同じ内容を使うため、コンポーネントから切り出して共有する。
//
// ※ 現状はダミーの直書き。バックエンド接続時に notices/groups 由来のおすすめ一覧へ差し替える想定。

export type RecoCard = {
  tag: string;
  title: string;
  desc: string;
  // 写真の URL（例: "/recommend/xxx.png"）。未設定なら color フォールバック。
  image?: string;
  // 写真が無い/失敗時の背景色（グループカラー想定。未設定は既定の水色）。
  color?: string;
};

export const recoCards: RecoCard[] = [
  {
    tag: "POSSE道場2026春",
    title: "POSSE道場からのお知らせ🥋",
    desc: "今週のPOSSE道場の開催内容が決定しました。参加希望の方は当日直接会場にお越しください。",
  },
  {
    tag: "夏ハ2026_全体",
    title: "夏ハ参加費振込依頼",
    desc: "夏ハッカソンの参加費振込のご案内です。詳細は最新のお知らせと同一内容です。",
  },
  {
    tag: "JOB交流会2026春",
    title: "JOB交流会のお知らせ",
    desc: "企業の方をお招きしたJOB交流会を開催します。参加を希望する方は、期限までに参加登録をお願いします。",
  },
  {
    tag: "POSSEフェス2026_全体",
    title: "POSSEフェス 出欠フォームの回答をお願いします！",
    desc: "来月開催予定のPOSSEフェスについて、出欠フォームへのご回答をお願いします。未回答の方には個別にリマインドが届きます。",
  },
];

// 本文抜粋: 改行をスペース化→trim→max 文字超は切って「…」付与（元HTML の処理を移植）。
export function excerpt(text: string, max = 42): string {
  const flat = text.replace(/\n+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max)}…` : flat;
}

// Hero のグラデーション背景（元: HeroSection と同じ値）。スライダーのヒーロースライドで再利用。
export const heroBackground =
  "radial-gradient(circle at 85% 30%, rgba(255,255,255,.35), transparent 45%)," +
  "radial-gradient(circle at 70% 90%, rgba(255,255,255,.2), transparent 55%)," +
  "linear-gradient(120deg, #58B8E8 0%, #8DDBEA 40%, #B9C8F2 75%, #F4B7A5 100%)";
