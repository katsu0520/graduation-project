"use client";

// フォルダのカード（元HTML .gcard.folder と folderCard()）。
// 本部生として / アーカイブで使う。クリックするとそのフォルダの中へ潜る（openFolder）。
//
// 元HTML 対応:
//   .gcard.folder .gthumb       { 中央寄せ / グラデーション背景（top フォルダは濃い青系） }
//   .gcard.folder.sub .gthumb   { 淡い青系グラデ（top でない下位フォルダ） }
//   .folder-glyph               { 58px のフォルダ型アイコン（top は白、sub は brand 半透明） }
//   .gcard.folder .gthumb-right { 右上に配置した「N グループ」チップ }
//   .folder-count-chip          { 半透明白 / brand-deep の件数チップ }
//   gbody はグループカードと共通（タイトル + 説明）。フッターの矢印も共通。
//
// 配下のグループ件数はツリーを数えて表示する（元HTML countGroups）。

import type { FolderNode } from "@/types/group";
import { countGroups } from "@/types/groupTree";

type GroupFolderCardProps = {
  node: FolderNode;
  // フォルダを開く（親で state.path に push する）。
  onOpen: (id: string) => void;
};

// 大きいフォルダアイコン（元HTML ICON.folder）。
function FolderGlyph({ isTop }: { isTop: boolean }) {
  return (
    <svg
      className={`h-[38px] w-[38px] lg:h-[58px] lg:w-[58px] ${
        isTop
          ? "text-white drop-shadow-[0_4px_10px_rgba(23,59,99,0.18)]"
          : "text-brand opacity-75"
      }`}
      viewBox="0 0 24 24"
      fill="rgba(255,255,255,.28)"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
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

function GroupFolderCard({ node, onOpen }: GroupFolderCardProps) {
  const count = countGroups(node.children);
  const isTop = Boolean(node.top);

  // サムネイルのグラデーション（元: .gcard.folder .gthumb / .sub）。
  const thumbBackground = isTop
    ? "linear-gradient(135deg, #58B8E8 0%, #8DDBEA 100%)"
    : "linear-gradient(135deg, #DDEFFA 0%, #EEF5FD 100%)";

  return (
    // 元: .gcard.folder（button。group hover で go-mark 反転）
    <button
      type="button"
      onClick={() => onOpen(node.id)}
      className="group border-border relative flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-[14px] border bg-white text-left transition hover:-translate-y-px hover:shadow-[0_6px_22px_rgba(191,231,250,0.9)]"
    >
      {/* サムネイル（元: .gthumb / 元SP .gcover。SP は aspect 236:112、PC は高さ112固定） */}
      <div
        className="relative flex aspect-[236/112] items-center justify-center p-[6px] lg:aspect-auto lg:h-[112px] lg:p-[10px]"
        style={{ background: thumbBackground }}
      >
        <FolderGlyph isTop={isTop} />
        {/* 右上の件数チップ（元: .gthumb-right 絶対配置 + .folder-count-chip） */}
        <span className="absolute top-[6px] right-[6px] lg:top-[10px] lg:right-[10px]">
          <span className="text-brand-deep rounded-full bg-white/90 px-[6px] py-[1px] text-[10px] font-bold lg:px-[9px] lg:py-[2px] lg:text-[11px]">
            {count} グループ
          </span>
        </span>
      </div>

      {/* 本文（元: .gbody。タイトル + 説明。SP は小さめ） */}
      <div className="flex min-w-0 flex-1 flex-col gap-[3px] px-[10px] pt-[9px] pb-[10px] lg:gap-[6px] lg:px-[14px] lg:pt-[12px] lg:pb-[4px]">
        <div
          className="text-text overflow-hidden text-[13px] leading-[1.35] font-bold overflow-ellipsis whitespace-nowrap lg:text-[15.5px] lg:font-extrabold"
          title={node.name}
        >
          {node.name}
        </div>
        <div className="text-muted line-clamp-2 min-h-[calc(1.5em*2)] overflow-hidden text-[11px] leading-[1.5] lg:min-h-[calc(1.55em*2)] lg:text-[12.5px] lg:leading-[1.55]">
          {node.desc ?? ""}
        </div>
      </div>

      {/* フッター（元: .gfoot。右下の丸い矢印。SP では省略） */}
      <div className="hidden justify-end px-[14px] pb-[12px] lg:flex">
        <span className="bg-sky text-brand group-hover:bg-brand flex h-[26px] w-[26px] items-center justify-center rounded-full transition-colors group-hover:text-white">
          <ArrowIcon />
        </span>
      </div>
    </button>
  );
}

export default GroupFolderCard;
