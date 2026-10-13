"use client";

// お知らせ一覧画面の全体レイアウト。
// 元HTML の .scroll-area 配下: page-hero → 検索条件カード(over-hero) → 結果カード、を再現する。
//
//   issue1: 全体レイアウト（済）
//   issue2: 検索条件UI（済 / NoticeFilterPanel）
//   issue3: テーブル表示（済 / NoticeResultsTable）
//   issue4: 一覧の操作（本コンポーネントで お気に入り / ページネーション / モーダル連携 を実装）
//
// 状態（issue4）:
//   appliedFilter : 確定した検索条件（検索/クリアで更新。更新時はページを1へ戻す）
//   favoriteIds   : お気に入り登録済みお知らせ ID 集合（星トグル）
//   readIds       : このセッションで開いて既読化した ID 集合（ダミーデータは直接書き換えない）
//   page          : 現在ページ
//   openNotice    : 開いているお知らせ（紐づくタスク込み）。null で閉じる
//
// 詳細モーダルはホームと共通の NoticeDetailModal を再利用する。

import { useState, useTransition } from "react";
import NoticeListHero from "@/components/notifications/NoticeListHero";
import NoticeResultsTable from "@/components/notifications/NoticeResultsTable";
import NoticeDetailModal from "@/components/home/NoticeDetailModal";
import NoticeSearchConditions from "@/components/notifications/NoticeSearchConditions";
import {
  type NoticeFilterCriteria,
  EMPTY_NOTICE_FILTER,
} from "@/types/noticeFilter";
import { getNoticeDetailAction } from "@/app/getNoticeDetailAction";
import type { GroupListItem } from "@/types/group";
import type { NoticeDetail, NoticeTableItem } from "@/types/notice";

type NoticeListViewProps = {
  groups: GroupListItem[];
  notices: NoticeTableItem[];
};

// 元HTML .shadow-sky（0 6px 22px rgba(191,231,250,.9)）。
const SHADOW_SKY = "shadow-[0_6px_22px_rgba(191,231,250,0.9)]";

function NoticeListView({ groups, notices }: NoticeListViewProps) {
  // 「検索する」／「条件をクリア」で確定した検索条件。issue3 の一覧描画で使用する。
  const [appliedFilter, setAppliedFilter] =
    useState<NoticeFilterCriteria>(EMPTY_NOTICE_FILTER);
  // お気に入り ID 集合。
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());
  // このセッションで既読化した ID 集合。
  const [readIds, setReadIds] = useState<Set<number>>(new Set());
  // 現在ページ（1 始まり）。
  const [page, setPage] = useState(1);
  // 開いているお知らせのid。nullのときは、モーダルを閉じる。
  const [openNoticeId, setOpenNoticeId] = useState<number | null>(null);
  // 取得したお知らせの詳細。取得中・失敗時はnull。
  const [noticeDetail, setNoticeDetail] = useState<NoticeDetail | null>(null);
  // 詳細の取得中かどうか。
  const [isNoticeLoading, startNoticeTransition] = useTransition();

  // 検索条件の確定：条件を更新し、ページを先頭へ戻す（元HTML applyFilters の page=1）。
  const handleApplyFilter = (criteria: NoticeFilterCriteria) => {
    setAppliedFilter(criteria);
    setPage(1);
  };

  // お気に入りの切替（元HTML toggleFav）。
  const handleToggleFavorite = (noticeId: number) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(noticeId)) {
        next.delete(noticeId);
      } else {
        next.add(noticeId);
      }
      return next;
    });
  };

  // 行クリック：詳細をServer Actionで取得してモーダルを開く。
  const handleOpenNotice = (noticeId: number) => {
    setOpenNoticeId(noticeId);
    setNoticeDetail(null);
    startNoticeTransition(async () => {
      const detail = await getNoticeDetailAction(noticeId);
      setNoticeDetail(detail);
    });
  };

  const handleNoticeClose = () => {
    setOpenNoticeId(null);
    setNoticeDetail(null);
  };

  return (
    // 元: .scroll-area ( flex-col / gap:22px / padding:22px 32px 40px / min-w:0 / overflow-x:hidden )
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      {/* ページ上部ヒーロー（タイトル＋説明＋マスク背景） */}
      <NoticeListHero />

      {/* 検索条件カード（issue2）。確定時にページを 1 へ戻す。 */}
      <NoticeSearchConditions groups={groups} onApply={handleApplyFilter} />

      {/* 結果テーブル（issue3 + issue4）。 */}
      <NoticeResultsTable
        notices={notices}
        filter={appliedFilter}
        favoriteIds={favoriteIds}
        readIds={readIds}
        currentPage={page}
        onPageChange={setPage}
        onToggleFavorite={handleToggleFavorite}
        onOpen={handleOpenNotice}
      />

      {/* お知らせ詳細モーダル（ホームと共通の NoticeDetailModal を再利用） */}
      <NoticeDetailModal
        notice={noticeDetail}
        isOpen={openNoticeId !== null}
        isLoading={isNoticeLoading}
        onClose={handleNoticeClose}
      />
    </div>
  );
}

export default NoticeListView;
