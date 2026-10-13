"use client";

// お知らせ一覧の結果テーブル（issue3 + issue4）。
// 元HTML の #results-card 内（結果ヘッダー + 表頭 + 行 + 0件 + ページネーション）を再現。
//
// issue3: 絞り込み・件数・未読ピル・表頭・0件表示
// issue4: お気に入り切替・ページネーション（1ページ 10件）・行クリックでモーダル
//
// 絞り込みは lib/notificationFilter の matchesNoticeFilter、並びは受信日時の降順。
// 既読は「元データの read」または「このセッションで開いて既読化した readIds」で判定する
// （元データ（ダミー）を直接書き換えないため、readIds を外から受け取る）。

import NoticeTableRow from "@/components/notifications/NoticeTableRow";
import NoticePagination from "@/components/notifications/NoticePagination";
import { matchesNoticeFilter } from "@/lib/notificationFilter";
import {
  type NoticeFilterCriteria,
  countActiveConditions,
} from "@/types/noticeFilter";
import type { Notice } from "@/types/notice";

type NoticeResultsTableProps = {
  // 全お知らせ（絞り込み前）。
  notices: Notice[];
  // 適用中の検索条件。
  filter: NoticeFilterCriteria;
  // お気に入り ID 集合。
  favoriteIds: ReadonlySet<number>;
  // このセッションで開いて既読化したお知らせ ID 集合。
  readIds: ReadonlySet<number>;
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
  favoriteIds,
  readIds,
  currentPage,
  onPageChange,
  onToggleFavorite,
  onOpen,
}: NoticeResultsTableProps) {
  // 既読の実効判定（元データ read か、セッション内で既読化したか）。
  const isRead = (notice: Notice) => notice.read || readIds.has(notice.id);

  // 絞り込み → 受信日時の降順（新しい順）。
  // 未読のみ絞り込みは実効既読で評価するため、matchesNoticeFilter には
  // read を実効値へ差し替えたオブジェクトを渡す。
  const results = notices
    .map((n) => ({ ...n, read: isRead(n) }))
    .filter((n) => matchesNoticeFilter(n, filter, favoriteIds))
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );

  const total = results.length;
  const unreadCount = results.filter((n) => !n.read).length;
  const hasActiveCondition = countActiveConditions(filter) > 0;

  // 現在ページ分だけスライス（ページ範囲外に出た場合は末尾ページへ丸める）。
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageItems = results.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    // 元: .card-section #results-card（白 / 角丸16 / shadow-sky / padding22 / gap16）
    <section className="border-border flex min-w-0 flex-col gap-[16px] overflow-hidden rounded-[16px] border bg-white p-[22px] shadow-[0_6px_22px_rgba(191,231,250,0.9)]">
      {/* 結果ヘッダー（元: .results-header / 左にタイトル + 件数） */}
      <div className="flex w-full items-center justify-between">
        <div className="flex items-baseline gap-[8px]">
          <span className="text-[17px] font-bold">
            {hasActiveCondition ? "検索結果" : "すべてのお知らせ"}
          </span>
          <span className="text-muted text-[14px]">
            {total} 件が該当しました
            {unreadCount > 0 && (
              // 未読ピル（元: .unread-pill 赤系ピル + 先頭に赤丸）
              <span className="text-red ml-[10px] inline-flex items-center gap-[6px] rounded-full bg-[#FFF0F1] px-[10px] py-[2px] text-[12px] font-bold">
                <span className="bg-red h-[6px] w-[6px] rounded-full" />
                未読 {unreadCount} 件
              </span>
            )}
          </span>
        </div>
      </div>

      {/* テーブル（元: .results-table / 枠 + 角丸12 + overflow hidden） */}
      <div className="border-border w-full overflow-hidden rounded-[12px] border">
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
              isFavorite={favoriteIds.has(notice.id)}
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

      {/* ページネーション（元: .pagination-row） */}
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
