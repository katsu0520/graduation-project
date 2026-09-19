type TaskPaginationProps = {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startItem: number;
  endItem: number;
  onPageChange: (page: number) => void;
};

function TaskPagination({
  currentPage,
  totalPages,
  totalItems,
  startItem,
  endItem,
  onPageChange,
}: TaskPaginationProps) {
  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  const countText =
    totalItems === 0
      ? "0 件"
      : `${startItem} - ${endItem} 件目を表示中 (全 ${totalItems} 件)`;

  return (
    <div className="flex w-full items-center justify-between pt-2">
      <span className="text-base text-gray-400">{countText}</span>

      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={!canPrev}
            className="rounded-md border border-gray-200 px-3 py-1.5 text-sm font-semibold text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            前へ
          </button>

          {pageNumbers.map((page) => {
            const active = page === currentPage;
            return (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                className={`min-w-9 rounded-md border px-3 py-1.5 text-sm font-semibold ${
                  active
                    ? "border-[#0071bc] bg-[#0071bc] text-white"
                    : "border-gray-200 text-gray-500 hover:bg-gray-100"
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
            className="rounded-md border border-gray-200 px-3 py-1.5 text-sm font-semibold text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            次へ
          </button>
        </div>
      )}
    </div>
  );
}

export default TaskPagination;
