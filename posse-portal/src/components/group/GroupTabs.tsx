// グループ / アーカイブのタブ（件数バッジ付き）。
"use client";

import type { GroupTabKey } from "@/components/group/types";

type TabDef = {
    key: GroupTabKey;
    label: string;
    count: string; // 件数バッジ（"7" や "全POSSE" など文字列で受ける）
};

type GroupTabsProps = {
    tabs: TabDef[];
    activeTab: GroupTabKey;
    onChange: (tab: GroupTabKey) => void;
};

function GroupTabs({ tabs, activeTab, onChange }: GroupTabsProps) {
    return (
        <div className="mb-7 flex gap-1 border-b border-gray-200">
            {tabs.map(({ key, label, count }) => {
                const active = key === activeTab;
                return (
                    <button
                        key={key}
                        type="button"
                        onClick={() => onChange(key)}
                        className={`flex items-center gap-1.5 border-b-2 px-[18px] py-3 text-[15px] font-semibold ${
                            active
                                ? "border-[#0071bc] text-[#0071bc]"
                                : "border-transparent text-gray-400"
                        }`}
                    >
                        {label}
                        <span
                            className={`rounded-full px-[7px] py-px text-xs ${
                                active
                                    ? "bg-[#e5f2fa] text-[#0071bc]"
                                    : "bg-[#eef1f3] text-gray-400"
                            }`}
                        >
                            {count}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

export type { TabDef };
export default GroupTabs;
