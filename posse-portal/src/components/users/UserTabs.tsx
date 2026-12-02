"use client";

// 「ユーザー一覧」「履歴」のタブ（元HTML の .tab-bar / .tab-btn / .count-pill）。

export type UserTab = "users" | "history";

type UserTabsProps = {
  activeTab: UserTab;
  onChange: (tab: UserTab) => void;
  userCount: number;
  historyCount: number;
};

// 元: .tab-btn（px:18 / py:11 / 15px 600 / 下線 2px）
const tabBase =
  "flex cursor-pointer items-center gap-[8px] border-0 border-b-2 bg-transparent px-[18px] py-[11px] text-[15px] font-semibold";
// 元: .count-pill（min-w:20 / h:20 / px:6 / radius:10 / 12.5px 700）
const pillBase =
  "inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-[10px] px-[6px] text-[12.5px] font-bold";

function UserTabs({
  activeTab,
  onChange,
  userCount,
  historyCount,
}: UserTabsProps) {
  const tabs: {
    key: UserTab;
    label: string;
    count: number;
    sub?: string;
  }[] = [
    { key: "users", label: "ユーザー一覧", count: userCount },
    { key: "history", label: "履歴", count: historyCount, sub: "過去1週間" },
  ];

  return (
    // 元: .tab-bar（flex / gap:4 / border-bottom）
    <div
      role="tablist"
      className="border-border flex w-full gap-[4px] border-b"
    >
      {tabs.map((tab) => {
        const active = tab.key === activeTab;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            id={`user-tab-${tab.key}`}
            aria-selected={active}
            aria-controls={`user-panel-${tab.key}`}
            onClick={() => onChange(tab.key)}
            className={`${tabBase} ${
              active
                ? "text-brand border-brand"
                : "text-muted border-transparent"
            }`}
          >
            {tab.label}
            <span
              className={`${pillBase} ${
                active ? "bg-sky text-brand" : "bg-mist text-muted"
              }`}
            >
              {tab.count}
            </span>
            {tab.sub && (
              // 元: .tab-sub（12px 600 muted / margin-left:2）
              <span className="text-muted ml-[2px] text-[12px] font-semibold">
                {tab.sub}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default UserTabs;
