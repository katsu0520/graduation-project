// 汎用ページネーション。前へ / ページ番号 / 次へ と、表示件数テキストを描画する。
// 状態は親が保持する（この部品は表示とクリック通知のみ）。

type PaginationProps = {
    currentPage: number; // 1始まり
    totalPages: number;
    totalItems: number;
    startItem: number; // このページ先頭の通し番号（1始まり）。0件のときは 0。
    endItem: number; // このページ末尾の通し番号。
    onPageChange: (page: number) => void;
};

function Pagination({
    currentPage,
    totalPages,
    totalItems,
    startItem,
    endItem,
    onPageChange,
}: PaginationProps) {
    const canPrev = currentPage > 1;
    const canNext = currentPage < totalPages;

    const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

    // 件数表示テキスト（0件のときの表記も考慮）
    const countText =
        totalItems === 0
            ? "0 件"
            : `${startItem} - ${endItem} 件目を表示中 (全 ${totalItems} 件)`;

    return (
        <div className="flex w-full items-center justify-between pt-2">
            <span className="text-base text-gray-400">{countText}</span>

            {totalPages > 1 && (
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => onPageChange(currentPage - 1)}
                        disabled={!canPrev}
                        className="flex size-8 items-center justify-center rounded border border-gray-200 text-base font-semibold text-[#2b2b2b] hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        ‹
                    </button>

                    {pageNumbers.map((page) => {
                        const active = page === currentPage;
                        return (
                            <button
                                key={page}
                                type="button"
                                onClick={() => onPageChange(page)}
                                className={`flex size-8 items-center justify-center rounded border text-base font-semibold ${
                                    active
                                        ? "border-[#0071bc] bg-[#0071bc] text-white"
                                        : "border-gray-200 text-[#2b2b2b] hover:bg-gray-100"
                                }`}
                            >
                                {page}
                            </button>
                        );
                    })}

                    <button
                        type="button"
                        onClick={() => onPageChange(currentPage + 1)}
                        disabled={!canNext}
                        className="flex size-8 items-center justify-center rounded border border-gray-200 text-base font-semibold text-[#2b2b2b] hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        ›
                    </button>
                </div>
            )}
        </div>
    );
}

export default Pagination;
