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
//   page          : 現在ページ
//   openNotice    : 開いているお知らせ（紐づくタスク込み）。null で閉じる
//
// 詳細モーダルはホームと共通の NoticeDetailModal を再利用する。
// 未読のお知らせを開いたときだけ「既読」ボタンを出し、押したら既読にする。

import { useState, useTransition, useCallback } from "react";
import Toast from "@/components/common/Toast";
import NoticeListHero from "@/components/notices/NoticeListHero";
import NoticeResultsTable from "@/components/notices/NoticeResultsTable";
import NoticeDetailModal from "@/components/home/NoticeDetailModal";
import NoticeSearchConditions from "@/components/notices/NoticeSearchConditions";
import {
  type NoticeFilterCriteria,
  EMPTY_NOTICE_FILTER,
} from "@/types/noticeFilter";
import { getNoticeDetailAction } from "@/app/getNoticeDetailAction";
import { toggleNoticeFavoriteAction } from "@/app/toggleNoticeFavoriteAction";
import { confirmNoticeReadAction } from "@/app/confirmNoticeReadAction";
import type { GroupListItem } from "@/types/group";
import type { NoticeDetail, NoticeTableItem } from "@/types/notice";

type NoticeListViewProps = {
  groups: GroupListItem[];
  notices: NoticeTableItem[];
};

function NoticeListView({ groups, notices }: NoticeListViewProps) {
  // 「検索する」／「条件をクリア」で確定した検索条件。issue3 の一覧描画で使用する。
  const [appliedFilter, setAppliedFilter] =
    useState<NoticeFilterCriteria>(EMPTY_NOTICE_FILTER);
  // お気に入りの更新中かどうか。
  const [, startFavoriteTransition] = useTransition();
  // toastメッセージ。nullのときは非表示。
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  // 現在ページ（1 始まり）。
  const [page, setPage] = useState(1);
  // 開いているお知らせのid。nullのときは、モーダルを閉じる。
  const [openNoticeId, setOpenNoticeId] = useState<number | null>(null);
  // 既読の保存中かどうか。
  const [isNoticeConfirming, startNoticeConfirmTransition] = useTransition();
  // 取得したお知らせの詳細。取得中・失敗時はnull。
  const [noticeDetail, setNoticeDetail] = useState<NoticeDetail | null>(null);
  // 詳細の取得中かどうか。
  const [isNoticeLoading, startNoticeTransition] = useTransition();

  // 検索条件の確定：条件を更新し、ページを先頭へ戻す（元HTML applyFilters の page=1）。
  const handleApplyFilter = (criteria: NoticeFilterCriteria) => {
    setAppliedFilter(criteria);
    setPage(1);
  };

  // お気に入りの切替：今の状態を見て、登録か解除をServer Actionで行う。
  const handleToggleFavorite = (noticeId: number) => {
    const notice = notices.find((notice) => notice.id === noticeId);
    if (!notice) return;
    startFavoriteTransition(async () => {
      const result = await toggleNoticeFavoriteAction(
        noticeId,
        notice.isFavorite,
      );
      if (result?.error) {
        setToastMessage(result.error);
      }
    });
  };

  const handleToastDismiss = useCallback(() => setToastMessage(null), []);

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

  // 開いているお知らせが未読か（未読のときだけ「既読」ボタンを出す）。
  const isOpenNoticeUnread =
    notices.find((notice) => notice.id === openNoticeId)?.isRead === false;

  // 「既読」: 既読にしてモーダルを閉じ、toast を出す。
  const handleNoticeConfirmRead = (noticeId: number) => {
    startNoticeConfirmTransition(async () => {
      const result = await confirmNoticeReadAction(noticeId);
      if (result?.error) {
        setToastMessage(result.error);
        return;
      }
      handleNoticeClose();
      setToastMessage("既読にしました");
    });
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
        onConfirmRead={isOpenNoticeUnread ? handleNoticeConfirmRead : undefined}
        isConfirming={isNoticeConfirming}
      />

      <Toast message={toastMessage} onDismiss={handleToastDismiss} />
    </div>
  );
}

export default NoticeListView;
