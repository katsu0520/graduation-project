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

import type { GroupTab } from "@/types/group";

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
    <>
      {/* ===== SP（lg 未満）: ピル型タブ（元SP .subtabs） ===== */}
      <div className="flex min-w-0 gap-[6px] lg:hidden" role="tablist">
        {tabs.map((tab) => {
          const isActive = tab.key === activeTab;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.key)}
              className={`inline-flex h-[34px] items-center gap-[6px] rounded-[17px] border px-[12px] text-[13px] font-bold whitespace-nowrap ${
                isActive
                  ? "bg-sky border-brand text-brand"
                  : "border-border text-muted bg-white"
              }`}
            >
              {tab.label}
              {/* 件数ピル（元SP .count-pill: min-w18 / h18 / 角丸9） */}
              <span
                className={`inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[9px] px-[5px] text-[11px] ${
                  isActive ? "text-brand bg-white" : "bg-mist text-muted"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ===== PC（lg 以上）: 下線タブ（元: .tab-bar / .tab-btn） ===== */}
      <div
        className="border-border hidden w-full gap-[4px] border-b lg:flex"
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
    </>
  );
}

export default GroupListTabs;
