// お知らせ一覧の統合コンポーネント。
// フィルタ状態・ページ状態・お知らせ（スター/チェック）を保持し、
// フィルタ適用 → ページ分割 → 各部品（検索条件 / 結果テーブル / ページネーション）へ受け渡す。
"use client";

import { useMemo, useState } from "react";
import Pagination from "@/components/common/Pagination";
import NotificationFilter from "@/components/notification/NotificationFilter";
import NotificationTable from "@/components/notification/NotificationTable";
import {
    initialFilterState,
    type CategoryKey,
    type NotificationFilterState,
    type NotificationItem,
} from "@/components/notification/types";

type NotificationArchiveProps = {
    notifications: NotificationItem[];
    pageSize?: number; // 1ページあたりの件数（既定 6）
};

// タグバリアント → 種類フィルタキーの対応。
// deadline（#締切）は種類フィルタに対応キーが無いため常に表示対象とする。
const variantToCategory: Record<string, CategoryKey | null> = {
    all: "all",
    nechu: "nechu",
    class: "class",
    mu: "mu",
    grad: "grad",
    deadline: null,
};

function NotificationArchive({
    notifications,
    pageSize = 6,
}: NotificationArchiveProps) {
    const [items, setItems] = useState<NotificationItem[]>(notifications);
    // 入力中のフィルタ（下書き）と、検索実行後に適用されるフィルタを分ける
    const [draftFilter, setDraftFilter] =
        useState<NotificationFilterState>(initialFilterState);
    const [appliedFilter, setAppliedFilter] =
        useState<NotificationFilterState>(initialFilterState);
    const [currentPage, setCurrentPage] = useState(1);

    // 適用中フィルタで絞り込み
    const filteredItems = useMemo(() => {
        const selectedCategories = Object.entries(appliedFilter.categories)
            .filter(([, on]) => on)
            .map(([key]) => key as CategoryKey);

        const keyword = appliedFilter.keyword.trim().toLowerCase();

        return items.filter((item) => {
            // 種類フィルタ（何も選択されていなければ全件、deadline は常に通す）
            if (selectedCategories.length > 0) {
                const cat = variantToCategory[item.tagVariant];
                if (cat !== null && !selectedCategories.includes(cat)) {
                    return false;
                }
            }

            // フリーワード（タイトル部分一致）
            if (keyword && !item.title.toLowerCase().includes(keyword)) {
                return false;
            }

            // 掲示期間（YYYY/MM/DD の文字列比較。未入力なら制限なし）
            if (appliedFilter.dateFrom && item.date < appliedFilter.dateFrom) {
                return false;
            }
            if (appliedFilter.dateTo && item.date > appliedFilter.dateTo) {
                return false;
            }

            return true;
        });
    }, [items, appliedFilter]);

    const totalItems = filteredItems.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * pageSize;
    const pagedItems = filteredItems.slice(startIndex, startIndex + pageSize);

    const startItem = totalItems === 0 ? 0 : startIndex + 1;
    const endItem = startIndex + pagedItems.length;

    // 現在ページの全行がチェック済みか
    const allChecked =
        pagedItems.length > 0 && pagedItems.every((item) => item.checked);

    const handleSearch = () => {
        setAppliedFilter(draftFilter);
        setCurrentPage(1);
    };

    const handleClear = () => {
        setDraftFilter(initialFilterState);
        setAppliedFilter(initialFilterState);
        setCurrentPage(1);
    };

    const toggleCheck = (id: string) => {
        setItems((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, checked: !item.checked } : item,
            ),
        );
    };

    const toggleStar = (id: string) => {
        setItems((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, starred: !item.starred } : item,
            ),
        );
    };

    const toggleCheckAll = () => {
        const pagedIds = new Set(pagedItems.map((item) => item.id));
        const next = !allChecked;
        setItems((prev) =>
            prev.map((item) =>
                pagedIds.has(item.id) ? { ...item, checked: next } : item,
            ),
        );
    };

    return (
        <div className="flex w-full flex-col gap-6">
            {/* 検索条件 */}
            <NotificationFilter
                filter={draftFilter}
                onChange={setDraftFilter}
                onClear={handleClear}
                onSearch={handleSearch}
            />

            {/* 検索結果 */}
            <div className="flex w-full flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6">
                <div className="flex items-baseline gap-2">
                    <span className="text-lg font-bold text-[#2b2b2b]">
                        お知らせ検索結果
                    </span>
                    <span className="text-base text-gray-400">
                        {totalItems} 件が該当しました
                    </span>
                </div>

                <NotificationTable
                    items={pagedItems}
                    allChecked={allChecked}
                    onToggleCheckAll={toggleCheckAll}
                    onToggleCheck={toggleCheck}
                    onToggleStar={toggleStar}
                />

                <Pagination
                    currentPage={safePage}
                    totalPages={totalPages}
                    totalItems={totalItems}
                    startItem={startItem}
                    endItem={endItem}
                    onPageChange={setCurrentPage}
                />
            </div>
        </div>
    );
}

export default NotificationArchive;
