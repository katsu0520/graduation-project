// タスク一覧のタグ・ステータス・重要バッジ表示部品。
// 色/ラベルの定義は共通の common/badge.ts に集約している。
import {
    taskStatusColorClass,
    taskStatusLabel,
    taskTagColorClass,
} from "@/components/common/badge";
import type { TaskStatus, TaskTag } from "@/components/task/types";

type TagBadgeProps = {
    tag: TaskTag;
    label: string;
    dimmed?: boolean; // 提出済み行では少し薄く表示する
};

// 属性タグ（#熱中ターム 等）のピル表示。
export function TagBadge({ tag, label, dimmed = false }: TagBadgeProps) {
    return (
        <span
            className={`inline-flex rounded px-2 py-0.5 text-[13px] font-medium ${taskTagColorClass[tag]} ${dimmed ? "opacity-70" : ""}`}
        >
            {label}
        </span>
    );
}

type StatusBadgeProps = {
    status: TaskStatus;
};

// ステータスバッジ（未提出 / 提出済み）。
export function StatusBadge({ status }: StatusBadgeProps) {
    return (
        <span
            className={`inline-flex rounded-xl px-2.5 py-1 text-sm font-semibold whitespace-nowrap ${taskStatusColorClass[status]}`}
        >
            {taskStatusLabel[status]}
        </span>
    );
}

// 「⚠ 重要」バッジ。期限超過・未提出・必須のタスクに付与する。
export function ImportantBadge() {
    return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[#ff5c5c] px-2 py-0.5 text-xs font-bold whitespace-nowrap text-white">
            ⚠ 重要
        </span>
    );
}
