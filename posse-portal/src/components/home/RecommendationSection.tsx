"use client";
// ホーム画面左カラム「今週のおすすめ」セクション。
// カード構造（ヘッダー: アイコン+タイトル+件数バッジ / 右:すべて見る、本文: カードグリッド）を再現。
//
// ※ 現状は .ts のダミーデータ抽選ではなく、おすすめ4件を直書きしている。
//   バックエンド接続時に、この直書き部分を notices/groups 由来のおすすめ一覧へ差し替える想定。
//   画像はグループ画像カラムが無いため color フォールバック（グループセクションと同じ方針）。
//   カードのクリック遷移/詳細モーダルは未実装のため、リンク/ハンドラは後続 Issue で接続。

import { useRef } from "react";
import Link from "next/link";
import CardImage from "@/components/home/CardImage";
import { excerpt } from "@/components/home/recommendations";
import { GROUP_CATEGORY_COLOR } from "@/lib/constants";
import type { RecommendedNoticeItem } from "@/types/notice";

type RecommendationSectionProps = {
  notices: RecommendedNoticeItem[];
};

// 「すべて見る」リンク先（お知らせ一覧ページ）。
const NOTICE_LIST_HREF = "/notices";

const PAGE_SIZE = 4;
const CARD_GAP = 16;

// おすすめ用アイコン（星）。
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

type PageButtonProps = {
  direction: "prev" | "next";
  onClick: () => void;
};

function PageButton({ direction, onClick }: PageButtonProps) {
  return (
    <button
      type="button"
      aria-label={direction === "prev" ? "前のおすすめ" : "次のおすすめ"}
      onClick={onClick}
      className="border-border text-brand hover:bg-sky flex size-[28px] items-center justify-center rounded-full border bg-white transition-colors"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[16px]"
        aria-hidden="true"
      >
        <path d={direction === "prev" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
      </svg>
    </button>
  );
}

function RecommendationSection({ notices }: RecommendationSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const isCarousel = notices.length > PAGE_SIZE;

  const scrollByPage = (direction: -1 | 1) => {
    const track = trackRef.current;
    const card = track?.firstElementChild;
    if (!track || !(card instanceof HTMLElement)) return;
    track.scrollBy({
      left: direction * (card.offsetWidth + CARD_GAP),
      behavior: "smooth",
    });
  };
  return (
    <section className="border-border shadow-sky flex min-w-0 flex-col gap-[10px] overflow-hidden rounded-[16px] border bg-white p-[14px] lg:gap-[16px] lg:p-[22px]">
      {/* ヘッダー: 左にアイコン+タイトル+件数バッジ、右に「すべて見る →」 */}
      <div className="flex items-center justify-between">
        <div className="text-text flex items-center gap-[8px]">
          <StarIcon />
          <h2 className="text-[15px] font-bold lg:text-[16px]">
            今週のおすすめ
          </h2>
          {/* 件数バッジ（水色系。表示件数から算出） */}
          <span className="bg-sky text-brand inline-flex items-center rounded-[10px] px-[8px] py-[2px] text-[12px] font-bold">
            {notices.length}件
          </span>
        </div>
        <div className="flex items-center gap-[10px]">
          {isCarousel && (
            <div className="flex gap-[6px]">
              <PageButton direction="prev" onClick={() => scrollByPage(-1)} />
              <PageButton direction="next" onClick={() => scrollByPage(1)} />
            </div>
          )}

          <Link
            href={NOTICE_LIST_HREF}
            className="text-brand hover:text-brand-dark text-[13px] font-semibold whitespace-nowrap"
          >
            すべて見る →
          </Link>
        </div>
      </div>

      {/* 本文: カードグリッド（div に直書き）。auto-fit/minmax でホーム幅に応じて 1〜2列に並ぶ。 */}
      {notices.length === 0 ? (
        <p className="text-muted text-[13px]">おすすめのお知らせはありません</p>
      ) : (
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory [scrollbar-width:none] gap-[16px] overflow-x-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {notices.map((notice) => (
            <Link
              key={notice.id}
              href={`/group/${notice.groupId}`}
              className="group border-border hover:border-brand hover:shadow-sky flex w-[calc((100%-48px)/4)] shrink-0 snap-start flex-col overflow-hidden rounded-[12px] border bg-white text-left transition"
            >
              {/* 上部画像領域: image があれば写真、無ければ color（既定水色）フォールバック。
                  左上タグは画像/フォールバックどちらの上にも重ねる。 */}
              <CardImage
                color={GROUP_CATEGORY_COLOR[notice.groupCategory].background}
                alt={notice.title}
              >
                <span className="text-brand absolute top-[8px] left-[8px] inline-flex max-w-[calc(100%-16px)] items-center overflow-hidden rounded-[6px] bg-white/90 px-[8px] py-[2px] text-[11px] font-bold text-ellipsis whitespace-nowrap">
                  #{notice.groupHashtag}
                </span>
              </CardImage>

              {/* 本文: タイトル（2行省略）＋ 本文抜粋 ＋ 右下矢印 */}
              <div className="flex min-w-0 flex-1 flex-col gap-[6px] p-[12px]">
                <h3 className="text-text line-clamp-2 text-[14px] leading-snug font-bold">
                  {notice.title}
                </h3>
                <p className="text-muted line-clamp-2 text-[12px] leading-snug">
                  {excerpt(notice.body)}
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
