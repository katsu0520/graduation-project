"use client";

// グループ一覧の白い一覧枠（元HTML の .card-section.over-hero.group-card-section）。
// 中身（上部操作エリア / タブ / 検索 / パンくず / 一覧）は後続 Issue(G2〜G8) で詰める。
// G1 ではまず「ヒーローに重なる、半透明白 + ぼかしの一覧枠」だけを用意する。
//
// 元HTML:
//   .card-section            { bg:card / border / radius:16px / shadow-sky / padding:22px /
//                              flex-col / gap:16px / min-w:0 / overflow:hidden }
//   .card-section.over-hero  { position:relative / z-index:1 / 半透明白(.9) + backdrop-blur(8px) }
//   .group-card-section      { gap:18px }  ← グループ一覧ではカード内の gap を 18px にする

import type { ReactNode } from "react";

type GroupListPanelProps = {
  // 一覧枠の中身（上部操作エリア・タブ・検索・一覧など）。
  children?: ReactNode;
};

function GroupListPanel({ children }: GroupListPanelProps) {
  return (
    // 元: .card-section.over-hero.group-card-section
    //   over-hero: relative / z-1 / 半透明白 + blur / shadow-sky。group-card-section は gap:18px。
    <section className="border-border relative z-[1] flex min-w-0 flex-col gap-[18px] overflow-hidden rounded-[16px] border bg-white/90 p-[22px] shadow-[0_6px_22px_rgba(191,231,250,0.9)] backdrop-blur-[8px]">
      {children}
    </section>
  );
}

export default GroupListPanel;
