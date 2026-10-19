"use client";

// グループ 1 件のカード（元HTML .gcard.group と groupCard()）。
// 上から: サムネイル（画像 or 色面）→ 本文（タイトル・説明・所属パス・メタ）→ フッター（矢印）。
//
// 元HTML 対応:
//   .gcard.group  { border / radius:14px / overflow:hidden / 白背景 / hover で shadow + 持ち上げ }
//   .gthumb       { h:112px / padding:10px / 上寄せ両端 / 背景 = tint（画像があれば画像を敷く） }
//   .gthumb .hashtag  { 半透明白 / 文字色 = STYLE.fg / #タグ }
//   .view-only    { 「閲覧のみ」ピル（muted / 半透明白） }
//   .unread-dot   { 赤ドット（未読のお知らせあり） }
//   .gbody        { padding:12px 14px 4px / flex-col / gap:6px }
//   .gtitle       { 800 / 15.5px / 1行省略 }
//   .gdesc        { 12.5px / muted / 2行省略（最小2行分の高さ確保） }
//   .gpath        { 所属フォルダのパス（sky 背景 / brand）。トップ階層では出さない }
//   .gmeta        { users「N人が閲覧できます」/ cal「期間 from 〜 to」 }
//   .gfoot        { 右下に go-mark（丸い矢印。hover で brand 反転） }
//
// 画像は public 配下 /group/<img||style>.jpg を試み、無ければ tint 色面で成立する。

import Link from "next/link";
import { useState } from "react";
import { GROUP_STYLE, type GroupNode } from "@/types/group";

type GroupCardProps = {
  node: GroupNode;
  // 所属フォルダ名のパス（検索結果やフォルダ内のとき表示。トップ階層では空）。
  trail?: string[];
};

// 人アイコン（元HTML ICON.users）。
function UsersIcon() {
  return (
    <svg
      className="text-brand h-[14px] w-[14px] shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

// カレンダーアイコン（元HTML ICON.cal）。
function CalIcon() {
  return (
    <svg
      className="text-brand h-[14px] w-[14px] shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
    </svg>
  );
}

// 丸い矢印（元HTML ICON.arrow）。
function ArrowIcon() {
  return (
    <svg className="h-[12px] w-[12px]" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3 8h9M8.5 4l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GroupCard({ node, trail }: GroupCardProps) {
  const style = GROUP_STYLE[node.style] ?? GROUP_STYLE.archive;
  // 画像パス（元HTML: /image/group/<img||style>.jpg → public 配下 /group/<img||style>.jpg）。
  const imageSrc = `/group/${node.img ?? node.style}.jpg`;
  // 画像読み込み失敗時は tint 色面にフォールバックする。
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = !imageFailed;

  const pathText = trail && trail.length ? trail.join(" › ") : null;

  return (
    // 元: .gcard.group（group hover で go-mark 反転するため group クラス付与）
    <Link
      href={node.href}
      className="group border-border relative flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-[14px] border bg-white text-left transition hover:-translate-y-px hover:shadow-[0_6px_22px_rgba(191,231,250,0.9)]"
    >
      {/* サムネイル（元: .gthumb。背景 = tint、画像があれば上に敷く） */}
      <div
        className="relative flex h-[112px] items-start justify-between gap-[8px] overflow-hidden p-[10px]"
        style={{ background: style.tint }}
      >
        {showImage && (
          // 任意のローカル画像をそのまま使うため通常の img を使用（CardImage と同方針）。
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageSrc}
            alt=""
            onError={() => setImageFailed(true)}
            className="absolute inset-0 size-full object-cover"
          />
        )}

        {/* タグ（元: .gthumb .hashtag。半透明白 + STYLE.fg の文字色） */}
        <span
          className="relative z-[1] inline-flex max-w-[calc(100%-64px)] items-center justify-center overflow-hidden rounded-[6px] bg-white/90 px-[10px] py-[3px] text-[12px] font-semibold overflow-ellipsis whitespace-nowrap"
          style={{ color: style.fg }}
        >
          #{node.tag}
        </span>

        {/* 右上: 閲覧のみ / 未読ドット（元: .gthumb-right） */}
        <span className="relative z-[1] ml-auto flex items-center gap-[6px]">
          {node.viewOnly && (
            <span className="text-muted rounded-full bg-white/90 px-[8px] py-[2px] text-[11px] font-bold whitespace-nowrap">
              閲覧のみ
            </span>
          )}
          {node.unread && (
            <span
              className="bg-red h-[10px] w-[10px] rounded-full shadow-[0_0_0_2px_#fff]"
              title="未読のお知らせがあります"
            />
          )}
        </span>
      </div>

      {/* 本文（元: .gbody） */}
      <div className="flex min-w-0 flex-1 flex-col gap-[6px] px-[14px] pt-[12px] pb-[4px]">
        {/* タイトル（元: .gtitle。1行省略） */}
        <div
          className="text-text overflow-hidden text-[15.5px] leading-[1.35] font-extrabold overflow-ellipsis whitespace-nowrap"
          title={node.name}
        >
          {node.name}
        </div>
        {/* 説明（元: .gdesc。2行省略 / 最小2行分の高さ確保） */}
        <div className="text-muted line-clamp-2 min-h-[calc(1.55em*2)] overflow-hidden text-[12.5px] leading-[1.55]">
          {node.desc}
        </div>

        {/* 所属パス（元: .gpath。トップ階層では非表示） */}
        {pathText && (
          <span
            className="bg-sky text-brand max-w-full self-start overflow-hidden rounded-[6px] px-[8px] py-[2px] text-[11.5px] font-bold overflow-ellipsis whitespace-nowrap"
            title={pathText}
          >
            {pathText}
          </span>
        )}

        {/* メタ（元: .gmeta。人数 / 期間） */}
        <div className="text-muted mt-[4px] flex flex-col gap-[3px] text-[12px] font-semibold">
          <span className="flex min-w-0 items-center gap-[6px] whitespace-nowrap">
            <UsersIcon />
            {node.members}人が閲覧できます
          </span>
          <span className="flex min-w-0 items-center gap-[6px] whitespace-nowrap">
            <CalIcon />
            <span className="text-disabled font-semibold">期間</span>
            {node.from} 〜 {node.to}
          </span>
        </div>
      </div>

      {/* フッター（元: .gfoot。右下の丸い矢印） */}
      <div className="flex justify-end px-[14px] pb-[12px]">
        <span className="bg-sky text-brand group-hover:bg-brand flex h-[26px] w-[26px] items-center justify-center rounded-full transition-colors group-hover:text-white">
          <ArrowIcon />
        </span>
      </div>
    </Link>
  );
}

export default GroupCard;
