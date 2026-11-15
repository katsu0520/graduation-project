"use client";

// グループ作成ページの画面切り替えタブ（元HTML の .seg.page-tabs / #page-tabs）。
// 「グループ作成」「フォルダ管理」の2タブ。
// 元HTML:
//   .seg { inline-flex / self-start / bg:#EAF5FB / radius:12px / padding:4px / gap:4px / flex-wrap }
//   .seg button { border:none / transparent / padding:9px 18px / radius:9px / 700 / 14px / #718096 }
//   .seg button:hover  { #1683D8 }
//   .seg button.active { bg:#FFFFFF / #1683D8 / shadow:0 2px 8px rgba(191,231,250,.9) }
//   .page-tabs { position:relative / z-index:1 } ← ヒーロー背景より前面に出す

export type GroupCreateTab = "create" | "folders";

const TABS: { key: GroupCreateTab; label: string }[] = [
  { key: "create", label: "グループ作成" },
  { key: "folders", label: "フォルダ管理" },
];

type GroupCreateTabsProps = {
  activeTab: GroupCreateTab;
  onChange: (tab: GroupCreateTab) => void;
};

function GroupCreateTabs({ activeTab, onChange }: GroupCreateTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="ページの切り替え"
      className="relative z-[1] inline-flex flex-wrap gap-[4px] self-start rounded-[12px] bg-[#EAF5FB] p-[4px]"
    >
      {TABS.map((tab) => {
        const isActive = tab.key === activeTab;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            id={`group-create-tab-${tab.key}`}
            aria-selected={isActive}
            aria-controls={`group-create-panel-${tab.key}`}
            onClick={() => onChange(tab.key)}
            className={`cursor-pointer rounded-[9px] border-none px-[18px] py-[9px] text-[14px] leading-[normal] font-bold ${
              isActive
                ? "bg-[#FFFFFF] text-[#1683D8] shadow-[0_2px_8px_rgba(191,231,250,0.9)]"
                : "bg-transparent text-[#718096] hover:text-[#1683D8]"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export default GroupCreateTabs;
