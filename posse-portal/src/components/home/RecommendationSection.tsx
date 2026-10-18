// ホーム画面左カラム「今週のおすすめ」セクション。
// カード構造（ヘッダー: アイコン+タイトル+件数バッジ / 右:すべて見る、本文: カードグリッド）を再現。
//
// ※ 現状は .ts のダミーデータ抽選ではなく、おすすめ4件を直書きしている。
//   バックエンド接続時に、この直書き部分を notices/groups 由来のおすすめ一覧へ差し替える想定。
//   画像はグループ画像カラムが無いため color フォールバック（グループセクションと同じ方針）。
//   カードのクリック遷移/詳細モーダルは未実装のため、リンク/ハンドラは後続 Issue で接続。

import Link from "next/link";
import CardImage from "@/components/home/CardImage";

// 「すべて見る」リンク先。お知らせ一覧ページは未作成のため既存ルーティング同様プレースホルダ。
const NOTICE_LIST_HREF = "#";

// 直書きするおすすめ（タグ / タイトル / 本文抜粋 / 画像 / 画像フォールバック色）。
// image を設定すると写真が表示される。未設定 or 読み込み失敗時は color（既定: 水色）。
type RecoCard = {
  tag: string;
  title: string;
  desc: string;
  // 写真の URL（例: "/recommend/xxx.png"）。未設定なら color フォールバック。
  image?: string;
  // 写真が無い/失敗時の背景色（グループカラー想定。未設定は既定の水色）。
  color?: string;
};
const recoCards: RecoCard[] = [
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

// 本文抜粋: 改行をスペース化→trim→42文字超は切って「…」付与（元HTML の処理を移植）。
function excerpt(text: string, max = 42): string {
  const flat = text.replace(/\n+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max)}…` : flat;
}

// おすすめ用アイコン（星）。SidebarIcons に該当キーが無いためローカル inline SVG。
function StarIcon() {
  return (
    <svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-brand size-[20px]"
      aria-hidden="true"
    >
      <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" />
    </svg>
  );
}

// 右下の丸背景矢印（通常: 薄水色背景+ブランド矢印 / hover: ブランド背景+白矢印）。
function ArrowBadge() {
  return (
    <span className="bg-sky text-brand group-hover:bg-brand flex size-[28px] items-center justify-center rounded-full transition-colors group-hover:text-white">
      <svg
        width={24}
        height={24}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[16px]"
        aria-hidden="true"
      >
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
      </svg>
    </span>
  );
}

function RecommendationSection() {
  return (
    <section className="border-border shadow-sky flex min-w-0 flex-col gap-[16px] overflow-hidden rounded-[16px] border bg-white p-[22px]">
      {/* ヘッダー: 左にアイコン+タイトル+件数バッジ、右に「すべて見る →」 */}
      <div className="flex items-center justify-between">
        <div className="text-text flex items-center gap-[8px]">
          <StarIcon />
          <h2 className="text-[16px] font-bold">今週のおすすめ</h2>
          {/* 件数バッジ（水色系。表示件数から算出） */}
          <span className="bg-sky text-brand inline-flex items-center rounded-[10px] px-[8px] py-[2px] text-[12px] font-bold">
            {recoCards.length}件
          </span>
        </div>
        <Link
          href={NOTICE_LIST_HREF}
          className="text-brand hover:text-brand-dark text-[13px] font-semibold whitespace-nowrap"
        >
          すべて見る →
        </Link>
      </div>

      {/* 本文: カードグリッド（div に直書き）。auto-fit/minmax でホーム幅に応じて 1〜2列に並ぶ。 */}
      {recoCards.length === 0 ? (
        <p className="text-muted text-[13px]">おすすめのお知らせはありません</p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-[16px]">
          {recoCards.map((card) => (
            <Link
              key={card.tag}
              href={NOTICE_LIST_HREF}
              className="group border-border hover:border-brand hover:shadow-sky flex flex-col overflow-hidden rounded-[12px] border bg-white text-left transition"
            >
              {/* 上部画像領域: image があれば写真、無ければ color（既定水色）フォールバック。
                  左上タグは画像/フォールバックどちらの上にも重ねる。 */}
              <CardImage image={card.image} color={card.color} alt={card.title}>
                <span className="text-brand absolute top-[8px] left-[8px] inline-flex max-w-[calc(100%-16px)] items-center overflow-hidden rounded-[6px] bg-white/90 px-[8px] py-[2px] text-[11px] font-bold text-ellipsis whitespace-nowrap">
                  #{card.tag}
                </span>
              </CardImage>

              {/* 本文: タイトル（2行省略）＋ 本文抜粋 ＋ 右下矢印 */}
              <div className="flex min-w-0 flex-1 flex-col gap-[6px] p-[12px]">
                <h3 className="text-text line-clamp-2 text-[14px] leading-snug font-bold">
                  {card.title}
                </h3>
                <p className="text-muted line-clamp-2 text-[12px] leading-snug">
                  {excerpt(card.desc)}
                </p>
                <div className="mt-auto flex justify-end pt-[4px]">
                  <ArrowBadge />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default RecommendationSection;
