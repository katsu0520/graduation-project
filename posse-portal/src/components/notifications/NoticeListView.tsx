"use client";

// お知らせ一覧画面の全体レイアウト。
// 元HTML の .scroll-area 配下: page-hero → 検索条件カード(over-hero) → 結果カード、を再現する。
//
//   issue1: 全体レイアウト（済）
//   issue2: 検索条件UI（済 / NoticeFilterPanel で確定条件を state 保持）
//   issue3: テーブル表示（NoticeResultsTable で一覧・件数・未読ピル・0件を描画）
//   issue4: 一覧の操作（お気に入り・ページネーション・モーダル連携）
//
// 余白・角丸・影・配色は元HTML の値をそのまま使う。

import { useState } from "react";
import NoticeListHero from "@/components/notifications/NoticeListHero";
import NoticeFilterPanel from "@/components/notifications/NoticeFilterPanel";
import NoticeResultsTable from "@/components/notifications/NoticeResultsTable";
import { notices } from "@/lib/dummy/noticeData";
import {
  type NoticeFilterCriteria,
  EMPTY_NOTICE_FILTER,
} from "@/types/noticeFilter";

function NoticeListView() {
  // 「検索する」／「条件をクリア」で確定した検索条件。
  const [appliedFilter, setAppliedFilter] =
    useState<NoticeFilterCriteria>(EMPTY_NOTICE_FILTER);

  return (
    // 元: .scroll-area ( flex-col / gap:22px / padding:22px 32px 40px / min-w:0 / overflow-x:hidden )
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      {/* ページ上部ヒーロー（タイトル＋説明＋マスク背景） */}
      <NoticeListHero />

      {/* 検索条件カード（issue2）。確定条件を state に保持する。 */}
      <NoticeFilterPanel onApply={setAppliedFilter} />

      {/* 結果テーブル（issue3）。適用条件で絞り込み、件数・未読ピル・0件を表示する。
          お気に入り操作・ページネーション・モーダル連携は issue4 で接続する。 */}
      <NoticeResultsTable notices={notices} filter={appliedFilter} />
    </div>
  );
}

export default NoticeListView;
