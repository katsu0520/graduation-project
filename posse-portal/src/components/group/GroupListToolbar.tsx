"use client";

// グループ一覧の上部操作エリア（元HTML の .card-top）。
//   左: 表示モード切替（.mode-segment「POSSE生として / 本部生として」）
//       …本部権限を持つ人だけに表示する（HAS_HQ）。
//   右: 新規グループ作成ボタン（.btn-create）。
//
// モード切替は「本部生として」の表示切り替えだけを担い、実データの出し分けは後続（G3）で接続する。
//
// 元HTML:
//   .mode-segment { inline-flex / self-start / mist 背景 / radius:12px / padding:4px / gap:4px }
//   .mode-segment.hidden { display:none }  ← 本部権限が無ければ非表示
//   .mode-btn        { padding:8px 18px / radius:9px / 700 / 14px / muted }
//   .mode-btn:hover  { brand }
//   .mode-btn.active { 白背景 / brand / shadow(0 2px 8px rgba(191,231,250,.9)) }
//   .btn-create      { brand 背景 / 白 / 700 / 14px / padding:10px 20px / radius:10px /
//                      shadow(0 4px 14px rgba(22,131,216,.25)) / margin-left:auto }
//   .btn-create:hover{ ocean 背景 / translateY(-1px) }

import Link from "next/link";
import type { GroupMode } from "@/types/group";

type GroupListToolbarProps = {
  // 現在の表示モード。
  mode: GroupMode;
  // 本部権限の有無。false のときモード切替セグメントを隠す（元HTML .mode-segment.hidden）。
  hasHonbuRole: boolean;
  canCreateGroup: boolean;
  // モード切替。
  onModeChange: (mode: GroupMode) => void;
};

// 新規グループ作成の遷移先。作成ページは未作成のためプレースホルダ。
const GROUP_CREATE_HREF = "#";

const MODE_TABS: { key: GroupMode; label: string }[] = [
  { key: "posse", label: "POSSE生として" },
  { key: "hq", label: "本部生として" },
];

function GroupListToolbar({
  mode,
  hasHonbuRole,
  canCreateGroup,
  onModeChange,
}: GroupListToolbarProps) {
  return (
    // 元: .card-top（flex / 両端寄せ / gap:16px / wrap）
    <div className="flex flex-wrap items-center justify-between gap-[16px]">
      {/* 表示モード切替（本部権限がある人だけに表示） */}
      {hasHonbuRole && (
        // 元: .mode-segment（inline-flex / self-start / mist / radius:12px / padding:4px / gap:4px）
        <div
          className="bg-mist inline-flex gap-[4px] self-start rounded-[12px] p-[4px]"
          role="tablist"
          aria-label="表示の切り替え"
        >
          {MODE_TABS.map((tab) => {
            const isActive = tab.key === mode;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onModeChange(tab.key)}
                // 元: .mode-btn / .mode-btn.active（白背景 + brand + shadow）
                className={`rounded-[9px] px-[18px] py-[8px] text-[14px] font-bold transition-colors ${
                  isActive
                    ? "text-brand bg-white shadow-[0_2px_8px_rgba(191,231,250,0.9)]"
                    : "text-muted hover:text-brand"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {/* 新規グループ作成ボタン（元: .btn-create / margin-left:auto で右端へ） */}
      {canCreateGroup && (
        <Link
          href={GROUP_CREATE_HREF}
          className="bg-brand hover:bg-ocean ml-auto inline-flex shrink-0 items-center gap-[8px] rounded-[10px] px-[20px] py-[10px] text-[14px] font-bold whitespace-nowrap text-white shadow-[0_4px_14px_rgba(22,131,216,0.25)] transition hover:-translate-y-px"
        >
          {/* プラスアイコン（元: .btn-create svg 16px / stroke-width 2.6） */}
          <svg
            className="h-[16px] w-[16px]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
            <path d="M12 5v14" />
          </svg>
          新規グループ作成
        </Link>
      )}
    </div>
  );
}

export default GroupListToolbar;
