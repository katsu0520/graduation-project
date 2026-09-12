// タグ・役割の色付きバッジ。複数画面で共有する。
import {
    roleBadgeClass,
    roleLabel,
    tagColorClass,
    type SenderRole,
    type TagVariant,
} from "@/components/common/badge";

// タグバッジ（#全体 / #MU など）
export function TagBadge({
    tag,
    variant,
}: {
    tag: string;
    variant: TagVariant;
}) {
    return (
        <span
            className={`inline-flex rounded px-2 py-0.5 text-[13px] font-medium whitespace-nowrap ${tagColorClass[variant]}`}
        >
            {tag}
        </span>
    );
}

// 役割バッジ（マスター / サバリ）
export function RoleBadge({ role }: { role: SenderRole }) {
    return (
        <span
            className={`inline-flex rounded-[10px] px-2 py-0.5 text-[12px] font-bold whitespace-nowrap ${roleBadgeClass[role]}`}
        >
            {roleLabel[role]}
        </span>
    );
}
