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

type TabDef = { key: TodoTabKey; label: string; count: number };

function TodoTabBar({
  activeTab,
  notSubmittedCount,
  allCount,
  onChange,
}: TodoTabBarProps) {
  const tabs: TabDef[] = [
    { key: "not-submitted", label: "未提出タスク", count: notSubmittedCount },
    { key: "all", label: "すべてのタスク", count: allCount },
  ];

  return (
    // 元: .tab-bar（flex / gap:4px / 下border / 全幅）
    <div className="border-border flex w-full gap-[4px] border-b">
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
  );
}

export default TodoTabBar;
