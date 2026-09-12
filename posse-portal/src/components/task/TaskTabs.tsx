// タブバー（未提出タスク / すべてのタスク）。件数ピル付き。
// 状態は親（TaskArchive）が保持し、クリックで onChange を呼ぶ。
import type { TaskTabKey } from "@/components/task/types";

type TabDef = {
    key: TaskTabKey;
    label: string;
    count: number;
};

type TaskTabsProps = {
    activeTab: TaskTabKey;
    notSubmittedCount: number;
    allCount: number;
    onChange: (tab: TaskTabKey) => void;
};

function TaskTabs({
    activeTab,
    notSubmittedCount,
    allCount,
    onChange,
}: TaskTabsProps) {
    const tabs: TabDef[] = [
        { key: "not-submitted", label: "未提出タスク", count: notSubmittedCount },
        { key: "all", label: "すべてのタスク", count: allCount },
    ];

    return (
        <div className="flex w-full gap-1 border-b border-gray-200">
            {tabs.map((tab) => {
                const active = tab.key === activeTab;
                return (
                    <button
                        key={tab.key}
                        type="button"
                        onClick={() => onChange(tab.key)}
                        className={`flex items-center gap-2 border-b-2 px-5 py-3 text-base font-semibold ${
                            active
                                ? "border-[#0071bc] text-[#0071bc]"
                                : "border-transparent text-gray-400"
                        }`}
                    >
                        {tab.label}
                        <span
                            className={`inline-flex h-5 min-w-5 items-center justify-center rounded-[10px] px-1.5 text-[13px] font-bold ${
                                active
                                    ? "bg-[#e5f2fa] text-[#0071bc]"
                                    : "bg-[#f3f4f6] text-gray-400"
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

export default TaskTabs;
