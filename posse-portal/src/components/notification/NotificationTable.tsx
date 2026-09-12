// お知らせ検索結果テーブル。ヘッダー行＋各お知らせ行を表示する。
import NotificationTableRow from "@/components/notification/NotificationTableRow";
import type { NotificationItem } from "@/components/notification/types";

type NotificationTableProps = {
    items: NotificationItem[];
    allChecked: boolean;
    onToggleCheckAll: () => void;
    onToggleCheck: (id: string) => void;
    onToggleStar: (id: string) => void;
};

function NotificationTable({
    items,
    allChecked,
    onToggleCheckAll,
    onToggleCheck,
    onToggleStar,
}: NotificationTableProps) {
    return (
        <div className="w-full overflow-hidden rounded-lg border border-gray-200">
            {/* ヘッダー */}
            <div className="flex items-center border-b border-gray-200 bg-[#fafbfd] px-3 py-2.5">
                <div className="flex w-10 shrink-0 items-center justify-center">
                    <input
                        type="checkbox"
                        className="size-4 accent-[#0071bc]"
                        checked={allChecked}
                        onChange={onToggleCheckAll}
                    />
                </div>
                <div className="flex w-10 shrink-0 items-center justify-center text-gray-400">
                    ☆
                </div>
                <p className="w-[100px] shrink-0 font-semibold text-gray-400">
                    掲示日
                </p>
                <p className="min-w-0 flex-1 font-semibold text-gray-400">
                    タイトル / タグ
                </p>
                <p className="w-[150px] shrink-0 font-semibold text-gray-400">
                    発信元
                </p>
            </div>

            {/* 行 */}
            {items.length > 0 ? (
                items.map((item) => (
                    <NotificationTableRow
                        key={item.id}
                        item={item}
                        onToggleCheck={onToggleCheck}
                        onToggleStar={onToggleStar}
                    />
                ))
            ) : (
                <p className="px-3 py-8 text-center text-base text-gray-400">
                    該当するお知らせはありません。
                </p>
            )}
        </div>
    );
}

export default NotificationTable;
