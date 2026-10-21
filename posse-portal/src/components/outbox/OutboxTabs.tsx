"use client";

// 情報発信ページの画面切り替えタブ（元HTML の .seg.page-tabs / #page-tabs）。
// 「お知らせ作成」「広告バナー」の2タブ。選んだタブで下の画面とヒーローのタイトルが切り替わる。
//
// 元HTML:
//   .seg          { inline-flex / self-start / bg:mist / radius:12px / padding:4px / gap:4px / flex-wrap }
//   .seg button   { none / transparent / cursor / padding:9px 18px / radius:9px / 700 / 14px / muted }
//   .seg button:hover   { brand }
//   .seg button.active  { bg:#fff / brand / shadow(0 2px 8px rgba(191,231,250,.9)) }
//   .page-tabs    { position:relative / z-index:1 }  ← ヒーロー背景より前面に出す

export type OutboxTab = "notice" | "banner";

type TabDef = { key: OutboxTab; label: string };

const TABS: TabDef[] = [
  { key: "notice", label: "お知らせ作成" },
  { key: "banner", label: "広告バナー" },
];

type OutboxTabsProps = {
  activeTab: OutboxTab;
  onChange: (tab: OutboxTab) => void;
};

function OutboxTabs({ activeTab, onChange }: OutboxTabsProps) {
  return (
    // 元: .seg.page-tabs（relative/z-1 でヒーロー背景より前面に）
    <div
      role="tablist"
      aria-label="ページの切り替え"
      className="bg-mist relative z-[1] inline-flex flex-wrap gap-[4px] self-start rounded-[12px] p-[4px]"
    >
      {TABS.map((tab) => {
        const isActive = tab.key === activeTab;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.key)}
            // 元: .seg button / .seg button.active
            className={`cursor-pointer rounded-[9px] px-[18px] py-[9px] text-[14px] font-bold ${
              isActive
                ? "text-brand bg-white shadow-[0_2px_8px_rgba(191,231,250,0.9)]"
                : "text-muted hover:text-brand bg-transparent"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export default OutboxTabs;
