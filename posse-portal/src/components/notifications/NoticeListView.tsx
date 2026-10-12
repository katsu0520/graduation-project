"use client";

// お知らせ一覧画面の全体レイアウト。
// 元HTML の .scroll-area 配下: page-hero → 検索条件カード(over-hero) → 結果カード、を再現する。
//
//   issue1: 全体レイアウト（済）
//   issue2: 検索条件UI（本コンポーネントに NoticeSearchConditions を組み込み、確定条件を state 保持）
//   issue3: テーブル表示（appliedFilter を使って一覧を描画する予定）
//   issue4: 一覧の操作（お気に入り・ページネーション・モーダル連携）
//
// 余白・角丸・影・配色は元HTML の値をそのまま使う。

import { useState } from "react";
import NoticeListHero from "@/components/notifications/NoticeListHero";
import NoticeSearchConditions from "@/components/notifications/NoticeSearchConditions";
import {
  type NoticeFilterCriteria,
  EMPTY_NOTICE_FILTER,
} from "@/types/noticeFilter";
import type { GroupListItem } from "@/types/group";

type NoticeListViewProps = {
  groups: GroupListItem[];
};

// 元HTML .shadow-sky（0 6px 22px rgba(191,231,250,.9)）。
const SHADOW_SKY = "shadow-[0_6px_22px_rgba(191,231,250,0.9)]";

function NoticeListView({ groups }: NoticeListViewProps) {
  // 「検索する」／「条件をクリア」で確定した検索条件。issue3 の一覧描画で使用する。
  const [appliedFilter, setAppliedFilter] =
    useState<NoticeFilterCriteria>(EMPTY_NOTICE_FILTER);

  return (
    // 元: .scroll-area ( flex-col / gap:22px / padding:22px 32px 40px / min-w:0 / overflow-x:hidden )
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      {/* ページ上部ヒーロー（タイトル＋説明＋マスク背景） */}
      <NoticeListHero />

      {/* 検索条件カード（issue2）。確定条件を state に保持する。 */}
      <NoticeSearchConditions groups={groups} onApply={setAppliedFilter} />

      {/* 結果カード（元: .card-section #results-card）
          結果ヘッダー・テーブル・ページネーションは issue3 / issue4 で実装する。 */}
      <section
        className={`border-border flex min-w-0 flex-col gap-[16px] overflow-hidden rounded-[16px] border bg-white p-[22px] ${SHADOW_SKY}`}
      >
        {/* issue3 で一覧テーブルに差し替えるプレースホルダ。
            暫定で適用中の条件数を見える化しておく（動作確認用）。 */}
        <p className="text-muted text-[14px]">
          （お知らせ一覧は今後ここに表示されます）
        </p>
        <p className="text-disabled text-[12px]">
          適用中グループ数: {appliedFilter.groupIds.length} / キーワード: 「
          {appliedFilter.keyword}」 / 期間: {appliedFilter.from || "指定なし"}{" "}
          〜{appliedFilter.to || "指定なし"} / 未読のみ:{" "}
          {appliedFilter.unreadOnly ? "ON" : "OFF"} / お気に入りのみ:{" "}
          {appliedFilter.favoriteOnly ? "ON" : "OFF"}
        </p>
      </section>
    </div>
  );
}

export default NoticeListView;
