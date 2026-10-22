"use client";

// お知らせ一覧の結果テーブル（issue3 + issue4）。
// 元HTML の #results-card 内（結果ヘッダー + 表頭 + 行 + 0件 + ページネーション）を再現。
//
// issue3: 絞り込み・件数・未読ピル・表頭・0件表示
// issue4: お気に入り切替・ページネーション（1ページ 10件）・行クリックでモーダル
//
// 絞り込みは lib/noticeFilter の matchesNoticeFilter、並びは受信日時の降順。

import NoticeTableRow from "@/components/notices/NoticeTableRow";
import NoticePagination from "@/components/notices/NoticePagination";
import { matchesNoticeFilter } from "@/lib/noticeFilter";
import {
  type NoticeFilterCriteria,
  countActiveConditions,
} from "@/types/noticeFilter";
import type { NoticeTableItem } from "@/types/notice";

type NoticeResultsTableProps = {
  // 全お知らせ（絞り込み前）。
  notices: NoticeTableItem[];
  // 適用中の検索条件。
  filter: NoticeFilterCriteria;
  // 現在ページ（1 始まり）とページ変更ハンドラ。
  currentPage: number;
  onPageChange: (page: number) => void;
  // お気に入り切替・行クリック。
  onToggleFavorite: (noticeId: number) => void;
  onOpen: (noticeId: number) => void;
};

// 1ページあたりの表示件数（元HTML PAGE_SIZE）。
const PAGE_SIZE = 10;

// 表頭セル（左揃え・muted・13px/700）。元: .table-head p / span.hd。
function HeadCell({ className, label }: { className: string; label?: string }) {
  return (
    <span className={`text-muted text-[13px] font-bold ${className}`}>
      {label}
    </span>
  );
}

function NoticeResultsTable({
  notices,
  filter,
  currentPage,
  onPageChange,
  onToggleFavorite,
  onOpen,
}: NoticeResultsTableProps) {
  // 検索条件で絞り込む(並びはgetNoticesで受信日時の降順に取得済み)。
  const results = notices.filter((notice) =>
    matchesNoticeFilter(notice, filter),
  );

  const total = results.length;
  const unreadCount = results.filter((notice) => !notice.isRead).length;
  const hasActiveCondition = countActiveConditions(filter) > 0;

  // 現在ページ分だけスライス（ページ範囲外に出た場合は末尾ページへ丸める）。
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageItems = results.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    // 元PC: .card-section #results-card（白 / 角丸16 / shadow-sky / padding22 / gap16）
    // SP  : 元SP .card（白 / 角丸16 / shadow-sky / padding:4px 18px）
    <section className="border-border relative flex min-w-0 flex-col overflow-hidden rounded-[16px] border bg-white px-[18px] py-[4px] shadow-[0_6px_22px_rgba(191,231,250,0.9)] lg:gap-[16px] lg:p-[22px]">
      {/* 結果ヘッダー（元: .results-header / 左にタイトル + 件数）。SP は 15px。 */}
      <div className="flex min-h-[44px] w-full flex-wrap items-center gap-[8px] lg:justify-between">
        <div className="flex flex-wrap items-baseline gap-[8px]">
          <span className="text-[15px] font-bold lg:text-[17px]">
            {hasActiveCondition ? "検索結果" : "すべてのお知らせ"}
          </span>
          <span className="text-muted flex flex-wrap items-center gap-[6px] text-[12px] font-semibold lg:text-[14px]">
            {total} 件
            <span className="hidden lg:inline">が該当しました</span>
            {unreadCount > 0 && (
              // 未読ピル（元: .unread-pill 赤系ピル + 先頭に赤丸）
              <span className="inline-flex items-center gap-[6px] rounded-full bg-[#FFF0F2] px-[8px] py-[1px] text-[11px] font-bold text-[#c73646]">
                未読 {unreadCount} 件
              </span>
            )}
          </span>
        </div>
      </div>

      {/* ===== SP（lg 未満）: カード行リスト（元SP #notice-table-body / .nrow） ===== */}
      <div className="lg:hidden">
        {total > 0 ? (
          pageItems.map((notice) => (
            <NoticeTableRow
              key={notice.id}
              notice={notice}
              isFavorite={notice.isFavorite}
              onToggleFavorite={onToggleFavorite}
              onOpen={onOpen}
            />
          ))
        ) : (
          <div className="text-muted py-[24px] text-center text-[13px]">
            条件に一致するお知らせはありません
          </div>
        )}
      </div>

      {/* ===== PC（lg 以上）: 表レイアウト（元: .results-table） ===== */}
      <div className="border-border hidden w-full overflow-hidden rounded-[12px] border lg:block">
        {/* 表頭（元: .table-head / mist 背景 / padding:12px 24px 12px 46px / gap:24px） */}
        <div className="bg-mist border-border flex items-center gap-[24px] border-b py-[12px] pr-[24px] pl-[46px]">
          <HeadCell className="flex w-[28px] shrink-0 items-center" />
          <HeadCell className="w-[96px] shrink-0" label="グループ" />
          <HeadCell className="min-w-0 flex-1" label="題名" />
          <HeadCell className="w-[132px] shrink-0" label="ロール" />
          <HeadCell className="w-[132px] shrink-0" label="発信者" />
          <HeadCell className="w-[96px] shrink-0" label="受信日時" />
        </div>

        {/* 本文（0件時は empty-row） */}
        {total > 0 ? (
          pageItems.map((notice) => (
            <NoticeTableRow
              key={notice.id}
              notice={notice}
              isFavorite={notice.isFavorite}
              onToggleFavorite={onToggleFavorite}
              onOpen={onOpen}
            />
          ))
        ) : (
          <div className="text-muted px-[24px] py-[36px] text-center text-[14px]">
            条件に一致するお知らせはありません
          </div>
        )}
      </div>

      {/* ページネーション（元: .pagination-row / 元SP .pagination） */}
      <NoticePagination
        currentPage={safePage}
        totalItems={total}
        pageSize={PAGE_SIZE}
        onPageChange={onPageChange}
      />
    </section>
  );
}

export default NoticeResultsTable;
