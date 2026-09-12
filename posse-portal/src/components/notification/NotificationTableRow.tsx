// お知らせ検索結果テーブルの1行。
// チェックボックス / スター / 掲示日 / タイトル+タグ(+添付ミニバッジ) / 発信元 を表示する。
import { TagBadge } from "@/components/common/Badges";
import { tagColorClass } from "@/components/common/badge";
import type { NotificationItem } from "@/components/notification/types";

type NotificationTableRowProps = {
    item: NotificationItem;
    onToggleCheck: (id: string) => void;
    onToggleStar: (id: string) => void;
};

function NotificationTableRow({
    item,
    onToggleCheck,
    onToggleStar,
}: NotificationTableRowProps) {
    return (
        <div className="flex items-center border-b border-gray-200 px-3 py-3 last:border-b-0">
            {/* チェック */}
            <div className="flex w-10 shrink-0 items-center justify-center">
                <input
                    type="checkbox"
                    className="size-4 accent-[#0071bc]"
                    checked={item.checked}
                    onChange={() => onToggleCheck(item.id)}
                />
            </div>

            {/* スター */}
            <div className="flex w-10 shrink-0 items-center justify-center">
                <button
                    type="button"
                    onClick={() => onToggleStar(item.id)}
                    className={`text-base leading-none ${
                        item.starred ? "text-[#f5b301]" : "text-gray-300"
                    }`}
                    aria-label={item.starred ? "お気に入り解除" : "お気に入り登録"}
                >
                    {item.starred ? "★" : "☆"}
                </button>
            </div>

            {/* 掲示日 */}
            <div className="w-[100px] shrink-0 text-base text-gray-400">
                {item.date}
            </div>

            {/* タイトル + タグ */}
            <div className="flex min-w-0 flex-1 items-center gap-2">
                <TagBadge label={item.tag} colorClass={tagColorClass[item.tagVariant]} />
                <span
                    className={`min-w-0 flex-1 truncate text-[17px] text-[#2b2b2b] ${
                        item.important ? "font-bold" : "font-normal"
                    }`}
                >
                    {item.title}
                </span>
                {item.hasAttachment && (
                    <span className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-[#e5f2fa] text-[11px] text-[#0071bc]">
                        @
                    </span>
                )}
            </div>

            {/* 発信元 */}
            <div className="w-[150px] shrink-0 text-base text-gray-400">
                {item.source}
            </div>
        </div>
    );
}

export default NotificationTableRow;
