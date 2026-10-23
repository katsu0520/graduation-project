"use client";

// グループ一覧の検索条件パネル（元HTML の .filter-panel 一式）。
//   .filter-toggle   : フィルタアイコン + 「検索条件」 + 有効条件数バッジ + 「開く/閉じる」 + シェブロン
//   .filter-collapse : grid-template-rows 0fr→1fr のアニメーションで開閉
//   中身は GroupFilterForm（G6: フリーワード / 期間 / アクション）。
//
// 開閉状態と「適用中の条件数（activeCount）」は親（GroupListPage）が管理する。
// 表示自体の出し分け（POSSE 生の通常一覧では非表示 = searchable()）も親で行い、
// 非表示時はこのコンポーネントを描画しない。

import { useId } from "react";
import GroupFilterForm from "@/components/group/GroupFilterForm";
import type { TreeNode } from "@/types/group";
import type { AppliedFilter } from "@/lib/dummy/groupList.filter";

type GroupFilterPanelProps = {
  // 開閉状態（親が管理）。
  isOpen: boolean;
  onToggle: () => void;
  // 適用中の有効条件数（バッジ表示。0 なら非表示）。
  activeCount: number;
  // フォームへ渡す値。
  isHq: boolean;
  rootNodes: TreeNode[];
  // フォームの確定・クリア。
  onApply: (applied: AppliedFilter) => void;
  onClear: () => void;
};

function GroupFilterPanel({
  isOpen,
  onToggle,
  activeCount,
  isHq,
  rootNodes,
  onApply,
  onClear,
}: GroupFilterPanelProps) {
  const collapseId = useId();

  return (
    // 元: .filter-panel（border / radius:12px / padding:14px 18px / 淡い背景 #FBFDFF）
    <div className="border-border rounded-[12px] border bg-[#FBFDFF] px-[18px] py-[14px]">
      {/* 開閉トグル（元: .filter-toggle） */}
      <button
        type="button"
        className="text-text flex min-h-[44px] w-full items-center gap-[8px] text-left lg:min-h-0 lg:gap-[10px]"
        aria-expanded={isOpen}
        aria-controls={collapseId}
        onClick={onToggle}
      >
        {/* フィルタ（スライダー）アイコン 20px brand（元: .ft-icon） */}
        <svg
          className="text-brand h-[20px] w-[20px] shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="21" x2="14" y1="4" y2="4" />
          <line x1="10" x2="3" y1="4" y2="4" />
          <line x1="21" x2="12" y1="12" y2="12" />
          <line x1="8" x2="3" y1="12" y2="12" />
          <line x1="21" x2="16" y1="20" y2="20" />
          <line x1="12" x2="3" y1="20" y2="20" />
          <line x1="14" x2="14" y1="2" y2="6" />
          <line x1="8" x2="8" y1="10" y2="14" />
          <line x1="16" x2="16" y1="18" y2="22" />
        </svg>

        {/* タイトル（元: .ft-title 15.5px/700） */}
        <span className="text-[15.5px] font-bold">検索条件</span>

        {/* 有効条件数バッジ（元: .filter-active-count。0 のときは非表示） */}
        {activeCount > 0 && (
          <span className="bg-brand rounded-[10px] px-[8px] py-px text-[12px] font-extrabold text-white">
            {activeCount}
          </span>
        )}

        {/* 右端の状態表示（元: .ft-state「開く/閉じる」+ シェブロン） */}
        <span className="text-brand ml-auto inline-flex items-center gap-[6px] text-[13px] font-bold">
          <span>{isOpen ? "閉じる" : "開く"}</span>
          <svg
            className={`h-[16px] w-[16px] transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </button>

      {/* 開閉領域（元: .filter-collapse grid-rows 0fr→1fr のアニメーション） */}
      <div
        id={collapseId}
        className="ease grid transition-[grid-template-rows] duration-[250ms]"
        style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
      >
        {/* 元: .filter-collapse-inner（overflow:hidden / visibility 切替） */}
        <div
          className="min-h-0 overflow-hidden"
          style={{ visibility: isOpen ? "visible" : "hidden" }}
        >
          <GroupFilterForm
            isHq={isHq}
            rootNodes={rootNodes}
            onApply={onApply}
            onClear={onClear}
          />
        </div>
      </div>
    </div>
  );
}

export default GroupFilterPanel;
