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
import { heroBackground } from "@/components/home/recommendations";

function HeroSection() {
  // 画像の読み込みに失敗したらグラデーションのみ表示に切り替える。
  const [imageAvailable, setImageAvailable] = useState(true);

  return (
    <section
      className="relative isolate min-h-[150px] overflow-hidden rounded-[16px] px-[18px] py-[18px] lg:min-h-[210px] lg:px-[34px] lg:py-[30px]"
      style={{ background: heroBackground }}
    >
      {/* 背景画像（元: Hero 右側約48%に敷かれる画像）。読み込み失敗時は描画しない。 */}
      {imageAvailable && (
        <Image
          src="/hero.jpg"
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

      {/* 右上の装飾テキスト（元: .hero-note、手書き風・わずかに傾ける）。SP では小さめ。 */}
      <span
        className="absolute top-[10px] right-[5%] text-[12px] text-white/85 italic select-none lg:top-[14px] lg:right-[6%] lg:text-[16px]"
        style={{ transform: "rotate(-4deg)" }}
      >
        New Experience, Next!
      </span>

      {/* ブランド表記（● POSSE PORT 横並び）。ロゴマークは共通部品を再利用。 */}
      <div className="flex items-center gap-[8px] text-white">
        <LogoMark size={22} />
        <span className="text-[15px] font-bold tracking-[1px]">POSSE PORT</span>
      </div>

      {/* メインコピー。SP は全幅・17px、PC は max-w-[52%]・26px。 */}
      <h1 className="mt-[12px] max-w-[72%] text-[17px] leading-[1.4] font-extrabold text-white lg:mt-[16px] lg:max-w-[52%] lg:text-[26px]">
        POSSEの価値に出会い、
        <br />
        次の経験へ。
      </h1>

      {/* サブコピー。SP は全幅・12.5px、PC は max-w-[48%]・14px。 */}
      <p className="mt-[6px] max-w-[88%] text-[12.5px] leading-[1.6] text-white/90 lg:mt-[10px] lg:max-w-[48%] lg:text-[14px] lg:leading-[1.7]">
        あなたに届く情報が、
        <br />
        新しい挑戦につながるきっかけになりますように。
      </p>
    </section>
  );
}

export default HeroSection;
