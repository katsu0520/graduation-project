"use client";

// ホーム画面最上部の Hero エリア。
// 元HTML（POSSE PORT ホーム）の .hero 構成を Next.js + Tailwind で再現する表示専用コンポーネント。
//
// 構成:
//   Hero（グラデーション背景が常にベース）
//     ├─ 背景画像（任意・読み込み失敗時は非表示にしてグラデーションを残す）
//     ├─ ブランド表記（● POSSE PORT 横並び）
//     ├─ メインコピー（2行）
//     ├─ サブコピー
//     └─ 右上の装飾テキスト（New Experience, Next!）
//
// 背景のグラデーション（linear + radial×2）は Tailwind だけでは表現しづらいため inline style で指定。
// ロゴマークはサイドバーと共通の LogoMark を再利用し、重複実装しない。

import Image from "next/image";
import { useState } from "react";
import LogoMark from "@/components/common/LogoMark";

type HeroSectionProps = {
  // 背景画像のパス（public 配下）。未指定時は /hero.jpg を試みる。
  // 画像が無い／読み込み失敗時はグラデーションのみで成立する。
  imageSrc?: string;
};

// 元: linear-gradient（120deg の水色〜紫〜ピンク）+ 薄い白の radial-gradient ×2。
const heroBackground =
  "radial-gradient(circle at 85% 30%, rgba(255,255,255,.35), transparent 45%)," +
  "radial-gradient(circle at 70% 90%, rgba(255,255,255,.2), transparent 55%)," +
  "linear-gradient(120deg, #58B8E8 0%, #8DDBEA 40%, #B9C8F2 75%, #F4B7A5 100%)";

function HeroSection({ imageSrc = "/hero.jpg" }: HeroSectionProps) {
  // 画像の読み込みに失敗したらグラデーションのみ表示に切り替える。
  const [imageAvailable, setImageAvailable] = useState(true);

  return (
    <section
      className="relative isolate min-h-[210px] overflow-hidden rounded-[16px] px-[34px] py-[30px]"
      style={{ background: heroBackground }}
    >
      {/* 背景画像（元: Hero 右側約48%に敷かれる画像）。読み込み失敗時は描画しない。 */}
      {imageAvailable && (
        <Image
          src={imageSrc}
          alt=""
          fill
          priority
          aria-hidden="true"
          sizes="(max-width: 768px) 100vw, 60vw"
          className="pointer-events-none -z-10 object-cover object-right"
          onError={() => setImageAvailable(false)}
        />
      )}

      {/* 画像がある場合に左側テキストの可読性を確保するための薄い暗がり（左→右で弱まる）。 */}
      {imageAvailable && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "linear-gradient(90deg, rgba(23,59,99,.35) 0%, rgba(23,59,99,.15) 45%, transparent 70%)",
          }}
        />
      )}

      {/* 右上の装飾テキスト（元: .hero-note、手書き風・わずかに傾ける） */}
      <span
        className="absolute top-[14px] right-[6%] text-[16px] text-white/85 italic select-none"
        style={{ transform: "rotate(-4deg)" }}
      >
        New Experience, Next!
      </span>

      {/* ブランド表記（● POSSE PORT 横並び）。ロゴマークは共通部品を再利用。 */}
      <div className="flex items-center gap-[8px] text-white">
        <LogoMark size={22} />
        <span className="text-[15px] font-bold tracking-[1px]">
          POSSE PORT
        </span>
      </div>

      {/* メインコピー（PC表示で2行） */}
      <h1 className="mt-[16px] max-w-[52%] text-[26px] leading-[1.4] font-extrabold text-white max-md:max-w-full">
        POSSEの価値に出会い、
        <br />
        次の経験へ。
      </h1>

      {/* サブコピー */}
      <p className="mt-[10px] max-w-[48%] text-[14px] leading-[1.7] text-white/90 max-md:max-w-full">
        あなたに届く情報が、
        <br />
        新しい挑戦につながるきっかけになりますように。
      </p>
    </section>
  );
}

export default HeroSection;
