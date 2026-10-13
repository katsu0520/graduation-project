"use client";

// グループ一覧のタブバー（元HTML .tab-bar / .tab-btn / .count-pill）。
// 「グループ」「アーカイブ」の2タブ。各タブに現在モードの件数ピルを表示する。
// 見た目はやること一覧（TodoTabBar）と同じトーン。
//
// 元HTML:
//   .tab-bar         { flex / gap:4px / 下border / 全幅 }
//   .tab-btn         { 700 / 15px / muted / padding:11px 16px / 下 2px 透明ボーダー / margin-bottom:-1px }
//   .tab-btn:hover   { brand }
//   .tab-btn.active  { brand / 下ボーダー brand }
//   .count-pill      { 12px / 700 / mist 背景 / muted / padding:1px 9px / radius:999 }
//   .tab-btn.active .count-pill { sky 背景 / brand }

import type { GroupTab } from "@/lib/dummy/groupList.data";

type GroupListTabsProps = {
  activeTab: GroupTab;
  groupsCount: number;
  archiveCount: number;
  onChange: (tab: GroupTab) => void;
};

type TabDef = { key: GroupTab; label: string; count: number };

function GroupListTabs({
  activeTab,
  groupsCount,
  archiveCount,
  onChange,
}: GroupListTabsProps) {
  const tabs: TabDef[] = [
    { key: "groups", label: "グループ", count: groupsCount },
    { key: "archive", label: "アーカイブ", count: archiveCount },
  ];

  return (
    // 元: .tab-bar（flex / gap:4px / 下border / 全幅）
    <div
      className="border-border flex w-full gap-[4px] border-b"
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = tab.key === activeTab;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.key)}
            // 元: .tab-btn / .tab-btn.active（margin-bottom:-1px で下 border を重ねる）
            className={`-mb-px flex items-center gap-[8px] border-b-2 px-[16px] py-[11px] text-[15px] font-bold ${
              isActive
                ? "border-brand text-brand"
                : "text-muted hover:text-brand border-transparent"
            }`}
          >
            {tab.label}
            {/* 件数ピル（元: .count-pill。active 時は sky 背景 + brand） */}
            <span
              className={`inline-flex items-center rounded-full px-[9px] py-px text-[12px] font-bold ${
                isActive ? "bg-sky text-brand" : "bg-mist text-muted"
              }`}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default GroupListTabs;
