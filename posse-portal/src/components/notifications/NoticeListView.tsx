"use client";

// お知らせ一覧画面の全体レイアウト（issue1「全体レイアウト」）。
// 元HTML の .scroll-area 配下: page-hero → 検索条件カード(over-hero) → 結果カード、を再現する。
//
// この issue で作るのは「枠組み（タイトル・説明・ヒーロー背景・白いボックス2つ・余白）」まで。
//   issue2: 検索条件UI（開閉・入力・検索/クリア）
//   issue3: テーブル表示（一覧・バッジ・未読/既読・件数・0件）
//   issue4: 一覧の操作（お気に入り・ページネーション・モーダル連携）
// のため、2つのカードの中身は後続 issue で差し込むプレースホルダにしてある。
//
// 余白・角丸・影・配色は元HTML の値をそのまま使う（globals.css のカラートークン / shadow-sky）。

import NoticeListHero from "@/components/notifications/NoticeListHero";

// 元HTML .shadow-sky（0 6px 22px rgba(191,231,250,.9)）。Tailwind 任意値で指定する。
const SHADOW_SKY = "shadow-[0_6px_22px_rgba(191,231,250,0.9)]";

function NoticeListView() {
  return (
    // 元: .scroll-area ( flex-col / gap:22px / padding:22px 32px 40px / min-w:0 / overflow-x:hidden )
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      {/* ページ上部ヒーロー（タイトル＋説明＋マスク背景） */}
      <NoticeListHero />

      {/* 検索条件カード（元: .card-section.over-hero.filter-card）
          over-hero: ヒーロー背景の上に重なるため、relative / z-1 / 半透明白 + blur。
          中身（開閉トグル・各条件・検索/クリア）は issue2 で実装する。 */}
      <section
        className={`border-border relative z-[1] flex min-w-0 flex-col overflow-hidden rounded-[16px] border bg-white/90 p-[22px] backdrop-blur-[8px] ${SHADOW_SKY}`}
      >
        {/* issue2 で検索条件UIに差し替えるプレースホルダ */}
        <p className="text-muted text-[14px]">
          （検索条件は今後ここに表示されます）
        </p>
      </section>

      {/* 結果カード（元: .card-section #results-card）
          結果ヘッダー・テーブル・ページネーションは issue3 / issue4 で実装する。 */}
      <section
        className={`border-border flex min-w-0 flex-col gap-[16px] overflow-hidden rounded-[16px] border bg-white p-[22px] ${SHADOW_SKY}`}
      >
        {/* issue3 で一覧テーブルに差し替えるプレースホルダ */}
        <p className="text-muted text-[14px]">
          （お知らせ一覧は今後ここに表示されます）
        </p>
      </section>
    </div>
  );
}

export default NoticeListView;
