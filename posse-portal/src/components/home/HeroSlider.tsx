"use client";

// SP（lg 未満）専用のヒーロースライダー。
// 元SP見本HTML の renderHero（.hero-track / .slide / .h-dots / 前後ボタン）を再現する。
//
// スライド構成（見本準拠）:
//   1) ヒーロー（グラデ背景＋コピー）
//   2) 広告バナー（タップでお知らせ一覧へ）
//
// 横スワイプは scroll-snap（CSS）で実現し、現在位置はスクロール量から算出してドットに反映する。
// 前後ボタンは 1 枚ずつスクロールし、端ではループする（見本の go() と同様）。
// PC では HomeView 側で lg:hidden にするため、このコンポーネントは SP 表示専用。

import Link from "next/link";
import { useRef, useState } from "react";
import CardImage from "@/components/home/CardImage";
import { heroBackground } from "@/components/home/recommendations";
import { GROUP_CATEGORY_COLOR } from "@/lib/constants";
import type { RecommendedNoticeItem } from "@/types/notice";

type HeroSliderProps = {
  notices: RecommendedNoticeItem[];
};
// おすすめ/バナーのリンク先（お知らせ一覧ページは未作成のためプレースホルダ）。
const NOTICE_LIST_HREF = "/notices";

// 広告バナーのダミー画像（PC 版 HomeBanner と同じ /banner.png）。
// 読み込み失敗時はグラデーション背景へフォールバックする。
const BANNER_IMAGE_SRC = "/banner.png";

function ChevronLeft() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[16px]"
      aria-hidden="true"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[16px]"
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function HeroSlider({ notices }: HeroSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  // 現在表示中のスライド番号（ドット表示用）。
  const [active, setActive] = useState(0);
  // 広告バナー画像の読み込みに失敗したら true（バナースライドごと非表示にする）。
  const [bannerFailed, setBannerFailed] = useState(false);

  // バナースライドを出すかどうか（画像が読み込めている間だけ出す）。
  const showBanner = !bannerFailed;

  // スライド総数 = ヒーロー1 + （バナー: 表示時のみ1）+ おすすめ件数。
  const slideCount = 1 + (showBanner ? 1 : 0) + notices.length;

  // スクロール量から現在のスライド番号を算出してドットに反映する。
  const handleScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const index = Math.round(el.scrollLeft / el.clientWidth);
    setActive(index);
  };

  // dir: -1 で前、+1 で次。端はループする（見本 go() と同様）。
  const go = (dir: number) => {
    const el = trackRef.current;
    if (!el) return;
    const current = Math.round(el.scrollLeft / el.clientWidth);
    const next = (current + dir + slideCount) % slideCount;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };

  return (
    <section
      className="shadow-sky relative overflow-hidden rounded-[18px]"
      aria-label="お知らせスライド"
    >
      {/* スライドトラック（横スクロール + scroll-snap）。各スライドは 100% 幅。 */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {/* 1) ヒーロー */}
        <div
          className="relative flex min-h-[150px] w-full shrink-0 snap-center flex-col justify-center gap-[5px] px-[18px] py-[18px] text-white"
          style={{ background: heroBackground }}
        >
          <span
            className="absolute top-[10px] right-[5%] text-[12px] text-white/85 italic select-none"
            style={{ transform: "rotate(-4deg)" }}
          >
            New Experience, Next!
          </span>
          <h2 className="max-w-[80%] text-[17px] leading-[1.4] font-extrabold">
            POSSEの価値に出会い、
            <br />
            次の経験へ。
          </h2>
          <p className="max-w-[90%] text-[12.5px] leading-[1.6] text-white/95">
            あなたに届く情報が、新しい挑戦につながるきっかけになりますように。
          </p>
        </div>

        {/* 2) 広告バナー（ダミー画像を全面表示のみ）。
            画像が無い / 読み込み失敗時はスライドごと表示しない（紺色の枠も残さない）。 */}
        {showBanner && (
          <Link
            href={NOTICE_LIST_HREF}
            className="relative flex min-h-[150px] w-full shrink-0 snap-center overflow-hidden"
          >
            {/* 背景のダミー画像（全面）。読み込み失敗時は bannerFailed を立ててスライドごと消す。 */}
            {/* next/image ではなく通常の img（任意の URL を許可。HomeBanner と同方針）。 */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={BANNER_IMAGE_SRC}
              alt="POSSE PORT バナー"
              onError={() => setBannerFailed(true)}
              className="absolute inset-0 size-full object-cover"
            />
          </Link>
        )}

        {/* 3〜) 今週のおすすめ（各 1 枚。タップでグループ詳細の該当お知らせを開く）。
            背景はグループ画像。無い/失敗時は category の色にフォールバックする。 */}
        {notices.map((notice) => (
          <Link
            key={notice.id}
            href={`/group/${notice.groupId}?notice=${notice.id}`}
            className="relative flex min-h-[150px] w-full shrink-0 snap-center flex-col justify-center gap-[6px] overflow-hidden px-[18px] py-[18px] text-white"
          >
            {/* 背景（画像 or カテゴリ色）。スライド全面に敷く。 */}
            <CardImage
              image={notice.groupImagePath ?? undefined}
              color={GROUP_CATEGORY_COLOR[notice.groupCategory].background}
              alt=""
              className="absolute inset-0"
            />
            {/* 白文字を読みやすくするための暗いグラデーション */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-black/10" />

            <span className="relative text-[12px] font-bold opacity-95">
              今週のおすすめ
            </span>
            <span className="relative inline-flex w-fit items-center rounded-[6px] bg-white/90 px-[8px] py-[2px] text-[11px] font-bold text-[#0878BE]">
              #{notice.groupHashtag}
            </span>
            <h2 className="relative line-clamp-2 text-[15px] leading-[1.4] font-extrabold">
              {notice.title}
            </h2>
          </Link>
        ))}
      </div>

      {/* 前後ボタン */}
      <button
        type="button"
        aria-label="前へ"
        onClick={() => go(-1)}
        className="absolute top-1/2 left-[6px] z-10 flex size-[30px] -translate-y-1/2 items-center justify-center rounded-full bg-[rgba(23,59,99,0.4)] text-white"
      >
        <ChevronLeft />
      </button>
      <button
        type="button"
        aria-label="次へ"
        onClick={() => go(1)}
        className="absolute top-1/2 right-[6px] z-10 flex size-[30px] -translate-y-1/2 items-center justify-center rounded-full bg-[rgba(23,59,99,0.4)] text-white"
      >
        <ChevronRight />
      </button>

      {/* ドット（現在位置を反映） */}
      <div className="absolute inset-x-0 bottom-[6px] z-10 flex justify-center gap-[7px]">
        {Array.from({ length: slideCount }).map((_, i) => (
          <i
            key={i}
            className={`h-[7px] rounded-full transition-all duration-200 ${
              i === active ? "w-[18px] bg-white" : "w-[7px] bg-white/65"
            }`}
          />
        ))}
      </div>
    </section>
  );
}

export default HeroSlider;
