"use client";

import Link from "next/link";
import { useState } from "react";
import { GROUP_CATEGORY_COLOR, ARCHIVED_GROUP_COLOR } from "@/lib/constants";
import type { GroupNode } from "@/types/group";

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
  const color = node.archived
    ? ARCHIVED_GROUP_COLOR
    : GROUP_CATEGORY_COLOR[node.category];
  const imageSrc = `/group/${node.img ?? node.category}.jpg`;
  // 画像読み込み失敗時は background 色面にフォールバックする。
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = !imageFailed;

  const pathText = trail && trail.length ? trail.join(" › ") : null;

  return (
    // 元: .gcard.group（group hover で go-mark 反転するため group クラス付与）
    <Link
      href={node.href}
      className="group border-border relative flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-[14px] border bg-white text-left transition hover:-translate-y-px hover:shadow-[0_6px_22px_rgba(191,231,250,0.9)]"
    >
      {/* サムネイル（元: .gthumb / 元SP .gcover。SP は aspect 236:112、PC は高さ112固定） */}
      <div
        className="relative flex aspect-[236/112] items-start justify-between gap-[8px] overflow-hidden p-[6px] lg:aspect-auto lg:h-[112px] lg:p-[10px]"
        style={{ background: color.background }}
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

        {/* タグ（元: .gthumb .hashtag / 元SP .gcover .gtag。SP 10px / PC 12px） */}
        <span
          className="relative z-[1] inline-flex max-w-[calc(100%-44px)] items-center justify-center overflow-hidden rounded-[6px] bg-white/90 px-[7px] py-[1px] text-[10px] font-semibold overflow-ellipsis whitespace-nowrap lg:max-w-[calc(100%-64px)] lg:px-[10px] lg:py-[3px] lg:text-[12px]"
          style={{ color: color.foreground }}
        >
          #{node.tag}
        </span>

        {/* 右上: 閲覧のみ / 未読ドット（元: .gthumb-right / 元SP .tr） */}
        <span className="relative z-[1] ml-auto flex items-center gap-[4px] lg:gap-[6px]">
          {node.viewOnly && (
            <span className="text-muted rounded-full bg-white/90 px-[5px] py-[1px] text-[9.5px] font-bold whitespace-nowrap lg:px-[8px] lg:py-[2px] lg:text-[11px]">
              閲覧のみ
            </span>
          )}
          {node.unread && (
            <span
              className="bg-red h-[11px] w-[11px] rounded-full shadow-[0_0_0_2px_#fff] lg:h-[10px] lg:w-[10px]"
              title="未読のお知らせがあります"
            />
          )}
        </span>
      </div>

      {/* 本文（元: .gbody / 元SP .gbody。SP は小さめ） */}
      <div className="flex min-w-0 flex-1 flex-col gap-[3px] px-[10px] pt-[9px] pb-[10px] lg:gap-[6px] lg:px-[14px] lg:pt-[12px] lg:pb-[4px]">
        {/* タイトル（元: .gtitle。1行省略） */}
        <div
          className="text-text overflow-hidden text-[13px] leading-[1.35] font-bold overflow-ellipsis whitespace-nowrap lg:text-[15.5px] lg:font-extrabold"
          title={node.name}
        >
          {node.name}
        </div>
        {/* 説明（元: .gdesc。2行省略 / 最小2行分の高さ確保） */}
        <div className="text-muted line-clamp-2 min-h-[calc(1.5em*2)] overflow-hidden text-[11px] leading-[1.5] lg:min-h-[calc(1.55em*2)] lg:text-[12.5px] lg:leading-[1.55]">
          {node.desc}
        </div>

        {/* 所属パス（元: .gpath。トップ階層では非表示） */}
        {pathText && (
          <span
            className="bg-sky text-brand max-w-full self-start overflow-hidden rounded-[6px] px-[8px] py-[2px] text-[11px] font-bold overflow-ellipsis whitespace-nowrap lg:text-[11.5px]"
            title={pathText}
          >
            {pathText}
          </span>
        )}

        {/* メタ（元: .gmeta。人数 / 期間。SP は人数のみ・期間は PC のみ） */}
        <div className="text-muted mt-auto flex flex-col gap-[3px] pt-[4px] text-[10.5px] font-semibold lg:mt-[4px] lg:text-[12px]">
          <span className="flex min-w-0 items-center gap-[6px] whitespace-nowrap">
            <UsersIcon />
            {node.members}人が閲覧できます
          </span>
          <span className="hidden min-w-0 items-center gap-[6px] whitespace-nowrap lg:flex">
            <CalIcon />
            <span className="text-disabled font-semibold">期間</span>
            {node.from} 〜 {node.to}
          </span>
        </div>
      </div>

      {/* フッター（元: .gfoot。右下の丸い矢印。SP では省略） */}
      <div className="hidden justify-end px-[14px] pb-[12px] lg:flex">
        <span className="bg-sky text-brand group-hover:bg-brand flex h-[26px] w-[26px] items-center justify-center rounded-full transition-colors group-hover:text-white">
          <ArrowIcon />
        </span>
      </div>
    </Link>
  );
}

export default GroupCard;
