"use client";

// お知らせ一覧ページ上部のヒーロー。
// 元HTML の .page-hero / .page-hero-bg / .page-hero-text をそのまま再現する。
//
// 特徴（元HTML のねらいを踏襲）:
//   ・ヒーロー画像/グラデーションは「枠線のあるカード」にはせず、マスクでぼかして背景になじませる。
//   ・左端は透明（タイトルの始まり付近から徐々に見え始める）。
//   ・上下も透明にフェードし、下側は後続の一覧カード背面まで（bottom:-78px）またがる。
//   ・テキスト（h1 + p）は背景の上に重ねて表示する。
//
// マスク（2枚の linear-gradient を intersect 合成）と、カード外へはみ出す配置
// （top:-22px / bottom:-78px / left:-32px / right:-32px）は Tailwind では表現しづらいため
// inline style で元の値をそのまま指定する。画像は任意で、読み込み失敗時はグラデーションを残す。

import Image from "next/image";
import { useState } from "react";

type NoticeListHeroProps = {
  // 背景画像のパス（public 配下）。未指定時は /hero.jpg を試みる。
  // 画像が無い／読み込み失敗時はグラデーションのみで成立する。
  imageSrc?: string;
};

// 元HTML .page-hero-bg の linear-gradient（120deg の水色〜紫〜ピンク）。
const heroGradient =
  "linear-gradient(120deg, #58B8E8 0%, #8DDBEA 40%, #B9C8F2 75%, #F4B7A5 100%)";

// 元HTML の 2枚マスク（右方向フェード + 上下フェード）を intersect で合成する指定。
// -webkit- と標準の両方を入れておく。
const heroMaskStyle: React.CSSProperties = {
  WebkitMaskImage:
    "linear-gradient(to right, transparent 0%, transparent 20%, rgba(0,0,0,.45) 40%, #000 65%), linear-gradient(to bottom, transparent 0%, #000 28%, #000 55%, transparent 100%)",
  WebkitMaskComposite: "source-in",
  maskImage:
    "linear-gradient(to right, transparent 0%, transparent 20%, rgba(0,0,0,.45) 40%, #000 65%), linear-gradient(to bottom, transparent 0%, #000 28%, #000 55%, transparent 100%)",
  maskComposite: "intersect",
};

function NoticeListHero({ imageSrc = "/hero.jpg" }: NoticeListHeroProps) {
  // 画像の読み込みに失敗したらグラデーションのみ表示に切り替える。
  const [imageAvailable, setImageAvailable] = useState(true);

  return (
    // 元: .page-hero ( position:relative / padding:30px 4px 46px / z-index:0 )
    <div className="relative z-0 px-[4px] pt-[30px] pb-[46px]">
      {/* 元: .page-hero-bg
          ( position:absolute / z-index:-1 / top:-22px bottom:-78px left:-32px right:-32px /
            opacity:.9 ) + マスク。
          画像があるときは画像を敷き、無いときはグラデーション背景を使う。 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -z-10"
        style={{
          top: "-22px",
          bottom: "-78px",
          left: "-32px",
          right: "-32px",
          opacity: 0.9,
          // 画像があるときは background を none にして <Image> を見せる（元: .page-hero-bg.has-img）。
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
        {/* 元: .page-hero-text h1 ( 26px / 800 / brand-deep / line-height:1.4 ) */}
        <h1 className="text-brand-deep text-[26px] leading-[1.4] font-extrabold">
          お知らせ一覧
        </h1>
        {/* 元: .page-hero-text p ( 14.5px / body-text ) */}
        <p className="text-body-text text-[14.5px]">
          これまでに届いたお知らせを、検索・確認できます。届いたお知らせは削除されません。
        </p>
      </div>
    </div>
  );
}

export default NoticeListHero;
