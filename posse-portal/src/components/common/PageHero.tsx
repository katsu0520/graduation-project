"use client";

// ページ上部の共通ヒーロー（元HTML の .page-hero / .page-hero-bg / .page-hero-text）。
// お知らせ一覧・やること一覧など、タイトルと説明文だけが異なるページで共用する。
//
// ヒーロー画像/グラデーションはカード化せず、マスクでぼかして背景になじませる。
// マスク（2枚の linear-gradient を intersect 合成）とカード外へはみ出す配置
// （top:-22px / bottom:-78px / left:-32px / right:-32px）は Tailwind では表現しづらいため
// inline style で元の値をそのまま指定する。画像は任意で、読み込み失敗時はグラデーションを残す。

import Image from "next/image";
import { useState } from "react";

type PageHeroProps = {
  // 見出し（h1）。
  title: string;
  // 説明文（p）。
  description: string;
  // 背景画像のパス（public 配下）。未指定時は /hero.jpg を試みる。
  // 画像が無い／読み込み失敗時はグラデーションのみで成立する。
  imageSrc?: string;
};

const heroGradient =
  "linear-gradient(120deg, #58B8E8 0%, #8DDBEA 40%, #B9C8F2 75%, #F4B7A5 100%)";

// 2枚マスク（右フェード + 上下フェード）を intersect 合成。
const heroMaskStyle: React.CSSProperties = {
  WebkitMaskImage:
    "linear-gradient(to right, transparent 0%, transparent 20%, rgba(0,0,0,.45) 40%, #000 65%), linear-gradient(to bottom, transparent 0%, #000 28%, #000 55%, transparent 100%)",
  WebkitMaskComposite: "source-in",
  maskImage:
    "linear-gradient(to right, transparent 0%, transparent 20%, rgba(0,0,0,.45) 40%, #000 65%), linear-gradient(to bottom, transparent 0%, #000 28%, #000 55%, transparent 100%)",
  maskComposite: "intersect",
};

function PageHero({
  title,
  description,
  imageSrc = "/hero.jpg",
}: PageHeroProps) {
  // 画像の読み込みに失敗したらグラデーションのみ表示に切り替える。
  const [imageAvailable, setImageAvailable] = useState(true);

  return (
    // 元: .page-hero ( position:relative / padding:30px 4px 46px / z-index:0 )
    <div className="relative z-0 px-[4px] pt-[30px] pb-[46px]">
      {/* 元: .page-hero-bg（カード外へはみ出す背景。下側は一覧カード背面までまたがる） */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -z-10"
        style={{
          top: "-22px",
          bottom: "-78px",
          left: "-32px",
          right: "-32px",
          opacity: 0.9,
          background: imageAvailable ? "none" : heroGradient,
          ...heroMaskStyle,
        }}
      >
        {imageAvailable && (
          <Image
            src={imageSrc}
            alt=""
            fill
            priority
            aria-hidden="true"
            sizes="100vw"
            className="object-cover"
            onError={() => setImageAvailable(false)}
          />
        )}
      </div>

      {/* 元: .page-hero-text ( position:relative / flex-col / gap:6px ) */}
      <div className="relative flex flex-col gap-[6px]">
        <h1 className="text-brand-deep text-[26px] leading-[1.4] font-extrabold">
          {title}
        </h1>
        <p className="text-body-text text-[14.5px]">{description}</p>
      </div>
    </div>
  );
}

export default PageHero;
