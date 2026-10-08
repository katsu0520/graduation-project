"use client";

// お知らせ一覧の結果テーブル（issue3）。元HTML の #results-card 内（結果ヘッダー + 表頭 + 行 + 0件）を再現。
//
// 構成（元HTML）:
//   results-header : 「すべてのお知らせ / 検索結果」 + 「N 件が該当しました」 + 未読ピル
//   table-head     : お気に入り / グループ / 題名 / ロール / 発信者 / 受信日時（すべて左揃え）
//   notice-row ×N  : NoticeTableRow（未読/既読の見た目）
//   empty-row      : 0件時「条件に一致するお知らせはありません」
//
// 絞り込みは lib/notificationFilter の matchesNoticeFilter を使い、受信日時の降順に並べる。
// ページネーション・お気に入り操作・行クリックのモーダル連携は issue4 で接続する。
// 本 issue では「適用条件に対する全該当件数の一覧・件数・0件表示」までを担う。

import NoticeTableRow from "@/components/notifications/NoticeTableRow";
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
  // お気に入り ID 集合（issue4 で管理。issue3 では空集合でよい）。
  favoriteIds?: ReadonlySet<number>;
  onToggleFavorite?: (noticeId: number) => void;
  onOpen?: (noticeId: number) => void;
};

// 表頭セル（左揃え・muted・13px/700）。元: .table-head p / span.hd。
function HeadCell({ className, label }: { className: string; label?: string }) {
  return (
    <span className={`text-muted text-[13px] font-bold ${className}`}>
      {label}
    </span>
  );
}

const EMPTY_FAVORITES: ReadonlySet<number> = new Set<number>();

function NoticeResultsTable({
  notices,
  filter,
  favoriteIds = EMPTY_FAVORITES,
  onToggleFavorite,
  onOpen,
}: NoticeResultsTableProps) {
  // 絞り込み → 受信日時の降順（新しい順）。
  const results = notices
    .filter((n) => matchesNoticeFilter(n, filter, favoriteIds))
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );

  const total = results.length;
  const unreadCount = results.filter((n) => !n.read).length;
  // 条件が1つでも有効なら「検索結果」、無ければ「すべてのお知らせ」。
  const hasActiveCondition = countActiveConditions(filter) > 0;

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
              <span className="bg-[#FFF0F1] text-red ml-[10px] inline-flex items-center gap-[6px] rounded-full px-[10px] py-[2px] text-[12px] font-bold">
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
          results.map((notice) => (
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
    </section>
  );
}

export default NoticeResultsTable;
