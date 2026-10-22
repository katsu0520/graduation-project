"use client";

// お知らせ一覧のページネーション（issue4）。元HTML の .pagination-row 一式を再現する。
//
// 構成（元HTML）:
//   .pagination-count    : 「X - Y 件目を表示中 (全 N 件)」（0件時は「0 件」）
//   .pagination-controls : ‹ + ページ番号（省略記号あり） + ›
// 総ページが 1 以下のときはコントロールを出さない（件数テキストのみ）。
//
// ページ番号の並びは lib/noticeFilter の buildPageItems で生成する。

import { buildPageItems } from "@/lib/noticeFilter";

type NoticePaginationProps = {
  // 現在ページ（1 始まり）。
  currentPage: number;
  // 総件数。
  totalItems: number;
  // 1ページあたりの件数。
  pageSize: number;
  // ページ移動時に呼ばれる。
  onPageChange: (page: number) => void;
};

function NoticePagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}: NoticePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  // 表示中の件目レンジ（元HTML pagination-count）。
  const start = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  // 元: .page-btn 共通スタイル（背景色は状態ごとに個別指定して競合を避ける）。
  const pageBtnBase =
    "border-border text-text inline-flex h-[34px] min-w-[34px] items-center justify-center rounded-[8px] border px-[8px] text-[14px] font-bold";

  return (
    // 元: .pagination-row（flex / justify-between / gap:12 / flex-wrap）
    <div className="flex flex-wrap items-center justify-between gap-[12px]">
      {/* 件数テキスト（元: .pagination-count 13.5px muted） */}
      <span className="text-muted text-[13.5px]">
        {totalItems > 0
          ? `${start} - ${end} 件目を表示中 (全 ${totalItems} 件)`
          : "0 件"}
      </span>

      {/* コントロール（元: .pagination-controls）。総ページ 1 以下は出さない。 */}
      {totalPages > 1 && (
        <div className="flex items-center gap-[6px]">
          {/* 前へ（元: ‹。先頭ページで disabled） */}
          <button
            type="button"
            aria-label="前のページ"
            disabled={currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
            className={`${pageBtnBase} enabled:hover:bg-mist bg-white disabled:cursor-default disabled:opacity-40`}
          >
            ‹
          </button>

          {/* ページ番号 / 省略記号 */}
          {buildPageItems(currentPage, totalPages).map((item, index) =>
            item === "…" ? (
              <span
                key={`ellipsis-${index}`}
                className="text-muted px-[4px]"
                aria-hidden="true"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                aria-current={item === currentPage ? "page" : undefined}
                onClick={() => onPageChange(item)}
                className={
                  item === currentPage
                    ? `${pageBtnBase} border-brand bg-brand font-extrabold text-white shadow-[0_2px_8px_rgba(22,131,216,0.35)]`
                    : `${pageBtnBase} hover:bg-mist bg-white`
                }
              >
                {item}
              </button>
            ),
          )}

          {/* 次へ（元: ›。末尾ページで disabled） */}
          <button
            type="button"
            aria-label="次のページ"
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            className={`${pageBtnBase} enabled:hover:bg-mist bg-white disabled:cursor-default disabled:opacity-40`}
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}

export default NoticePagination;
