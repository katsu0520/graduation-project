"use client";

// やること一覧のタブバー（元HTML .tab-bar / .tab-btn / .count-pill）。
// 「未提出タスク」「すべてのタスク」の2タブ。各タブに件数ピルを表示する。
//
// 元HTML:
//   .tab-btn            { 600 / 15px / muted / padding:11px 18px / 下 2px 透明ボーダー }
//   .tab-btn.active     { brand / 下ボーダー brand }
//   .count-pill         { min-w:20px / h:20px / 角丸10 / mist 背景 / muted }
//   .tab-btn.active .count-pill { sky 背景 / brand }

export type TodoTabKey = "not-submitted" | "all";

type TodoTabBarProps = {
  activeTab: TodoTabKey;
  notSubmittedCount: number;
  allCount: number;
  onChange: (tab: TodoTabKey) => void;
};

type TabDef = {
  key: TodoTabKey;
  label: string;
  spLabel: string;
  count: number;
};

function TodoTabBar({
  activeTab,
  notSubmittedCount,
  allCount,
  onChange,
}: TodoTabBarProps) {
  const tabs: TabDef[] = [
    {
      key: "not-submitted",
      label: "未提出タスク",
      spLabel: "未提出",
      count: notSubmittedCount,
    },
    { key: "all", label: "すべてのタスク", spLabel: "すべて", count: allCount },
  ];

  return (
    <>
      {/* ===== SP（lg 未満）: セグメントコントロール（元SP HTML .seg） ===== */}
      <div
        className="bg-mist flex gap-[4px] rounded-[12px] p-[3px] lg:hidden"
        role="tablist"
        aria-label="表示の切り替え"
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
              className={`flex h-[36px] min-w-0 flex-1 items-center justify-center gap-[6px] rounded-[9px] text-[13px] font-bold whitespace-nowrap ${
                isActive
                  ? "text-brand bg-white shadow-[0_1px_6px_rgba(120,170,210,0.25)]"
                  : "text-muted"
              }`}
            >
              {tab.spLabel}
              {/* 件数ピル（元SP .cnt: min-w20 / h18 / 角丸9 / sky 背景 / brand） */}
              <span className="bg-sky text-brand inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[9px] px-[6px] text-[11px]">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ===== PC（lg 以上）: 下線タブ（元: .tab-bar / .tab-btn） ===== */}
      <div className="border-border hidden w-full gap-[4px] border-b lg:flex">
        {tabs.map((tab) => {
          const isActive = tab.key === activeTab;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onChange(tab.key)}
              className={`flex items-center gap-[8px] border-b-2 px-[18px] py-[11px] text-[15px] font-semibold ${
                isActive
                  ? "border-brand text-brand"
                  : "text-muted border-transparent"
              }`}
            >
              {tab.label}
              {/* 件数ピル（元: .count-pill。active 時は sky 背景 + brand） */}
              <span
                className={`inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-[10px] px-[6px] text-[12.5px] font-bold ${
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

export default TodoTabBar;
