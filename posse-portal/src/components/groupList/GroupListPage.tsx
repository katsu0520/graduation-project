"use client";

// グループ一覧画面の全体レイアウト（元HTML の .scroll-area 配下）。
// 構成（元HTML）: page-hero（ヒーロー）→ card-section.over-hero（白い一覧枠）。
//
// 実装の進め方（Issue 対応）:
//   G1: 外側レイアウト（本コンポーネント + GroupListPanel。背景・余白・スクロール領域・白い一覧枠）←いまここ
//   G2: ヒーロー + 上部操作エリア（GroupListHero / GroupListToolbar）
//   G3: タブと表示用データ（GroupListTabs / groupList.data.ts）
//   G4: 通常グループ一覧（GroupListContent / GroupCard）
//   G5: フォルダ表示と階層移動（GroupFolderCard / GroupBreadcrumb）
//   G6: 検索パネルと基本入力欄（GroupFilterPanel / GroupFilterForm）
//   G7: 本部生用の検索条件と絞り込み（groupList.filter.ts）
//   G8: 検索結果と空状態
//
// 背景色（--bg #F5FAFE）は、お知らせ一覧など他ページと同様 body/レイアウト側の既定に委ねる。
// ここでは元HTML の .scroll-area と同じ余白・間隔・スクロール挙動を再現する。

import GroupListPanel from "@/components/groupList/GroupListPanel";

function GroupListPage() {
  return (
    // 元: .scroll-area ( flex-col / gap:22px / padding:22px 32px 40px / min-w:0 / overflow-x:hidden )
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      {/* ヒーロー（G2 で GroupListHero を配置）。G1 では場所の確保のみ。 */}

      {/* 白い一覧枠。中身は後続 Issue で詰める（G1 では空）。 */}
      <GroupListPanel />
    </div>
  );
}

export default GroupListPage;
