// 複数画面で共有するバッジ表示部品。
// 色/ラベルの定義は common/badge.ts に集約している。

type TagBadgeProps = {
    label: string;
    colorClass: string; // 呼び出し側が色マップから引いて渡す（Tailwind クラス）
    className?: string; // whitespace 制御など追加のクラス
};

// 属性タグ（#熱中ターム / #全体 など）のピル表示。色は呼び出し側が指定する。
export function TagBadge({ label, colorClass, className = "" }: TagBadgeProps) {
    return (
        <span
            className={`inline-flex shrink-0 rounded px-2 py-0.5 text-[13px] font-medium whitespace-nowrap ${colorClass} ${className}`}
        >
            {label}
        </span>
    );
}
