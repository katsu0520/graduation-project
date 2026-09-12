// 複数画面で共有するバッジ表示部品。
// 色/ラベルの定義は common/badge.ts に集約している。
import {
    taskStatusColorClass,
    taskStatusLabel,
    type TaskStatusVariant,
} from "@/components/common/badge";

type TagBadgeProps = {
    label: string;
    colorClass: string; // 呼び出し側が色マップから引いて渡す（Tailwind クラス）
    dimmed?: boolean; // 提出済み行などで少し薄く表示する
    className?: string; // whitespace 制御など追加のクラス
};

// 属性タグ（#熱中ターム / #全体 など）のピル表示。色は呼び出し側が指定する。
export function TagBadge({
    label,
    colorClass,
    dimmed = false,
    className = "",
}: TagBadgeProps) {
    return (
        <span
            className={`inline-flex rounded px-2 py-0.5 text-[13px] font-medium ${colorClass} ${dimmed ? "opacity-70" : ""} ${className}`}
        >
            {label}
        </span>
    );
}

type StatusBadgeProps = {
    status: TaskStatusVariant;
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

// 「⚠ 重要」バッジ。期限超過・未提出・必須のタスクなどに付与する。
export function ImportantBadge() {
    return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[#ff5c5c] px-2 py-0.5 text-xs font-bold whitespace-nowrap text-white">
            ⚠ 重要
        </span>
    );
}
