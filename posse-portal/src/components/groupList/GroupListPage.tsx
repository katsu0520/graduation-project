"use client";

// グループ一覧画面の全体レイアウト（元HTML の .scroll-area 配下）。
// 構成（元HTML）: page-hero（ヒーロー）→ card-section.over-hero（白い一覧枠）。
//
// 実装の進め方（Issue 対応）:
//   G1: 外側レイアウト（本コンポーネント + GroupListPanel。背景・余白・スクロール領域・白い一覧枠）←済
//   G2: ヒーロー + 上部操作エリア（GroupListHero / GroupListToolbar）←いまここ
//   G3: タブと表示用データ（GroupListTabs / groupList.data.ts）
//   G4: 通常グループ一覧（GroupListContent / GroupCard）
//   G5: フォルダ表示と階層移動（GroupFolderCard / GroupBreadcrumb）
//   G6: 検索パネルと基本入力欄（GroupFilterPanel / GroupFilterForm）
//   G7: 本部生用の検索条件と絞り込み（groupList.filter.ts）
//   G8: 検索結果と空状態
//
// 状態（G2 時点）:
//   mode : 表示モード（posse / hq）。本部権限がある人だけ切り替えられる。
//   tab  : 現在のタブ（G3 で接続）。G2 では既定の "groups" を使い、ヒーロー説明文の算出に使う。

import { useState } from "react";
import GroupListHero from "@/components/groupList/GroupListHero";
import GroupListToolbar, {
  type GroupMode,
} from "@/components/groupList/GroupListToolbar";
import GroupListPanel from "@/components/groupList/GroupListPanel";
import { currentUser } from "@/lib/dummy/userData";

// タブ種別（G3 で GroupListTabs に接続）。
type GroupTab = "groups" | "archive";

// ヒーロー説明文（元HTML HERO_DESC）。キーは `${mode}-${tab}`。
const HERO_DESC: Record<string, string> = {
  "posse-groups":
    "自分に閲覧権限があるグループです。アーカイブされていないグループが 1 つずつ表示されます。",
  "posse-archive":
    "期間を終えてアーカイブされたグループです。フォルダにまとめられ、閲覧のみできます。",
  "hq-groups":
    "本部生として、熱中ターム・結束タームのオープンなグループをすべて閲覧できます。",
  "hq-archive":
    "本部生として、熱中ターム・結束タームの過去のグループをすべて閲覧できます。",
};

function GroupListPage() {
  // 表示モード（元HTML state.mode）。
  const [mode, setMode] = useState<GroupMode>("posse");
  // タブ（元HTML state.tab）。G3 で切り替えを接続する。
  const [tab] = useState<GroupTab>("groups");

  // 本部権限の有無（元HTML HAS_HQ = roles.includes('honbu')）。
  // ダミーの現在ユーザーに honbu ロールがあればモード切替を表示する。
  const hasHq = currentUser.badgeRoles.includes("honbu");

  // モード切替（元HTML setMode）。本部権限が無ければ hq に切り替えない。
  const handleModeChange = (next: GroupMode) => {
    if (next === "hq" && !hasHq) return;
    setMode(next);
    // タブ・検索状態のリセットは G3 以降で接続する。
  };

  // ヒーロー説明文（モード・タブに応じて切り替え）。
  const heroDescription = HERO_DESC[`${mode}-${tab}`];

  return (
    // 元: .scroll-area ( flex-col / gap:22px / padding:22px 32px 40px / min-w:0 / overflow-x:hidden )
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      {/* ヒーロー（タイトル固定 + モード/タブ連動の説明文） */}
      <GroupListHero description={heroDescription} />

      {/* 白い一覧枠。上部操作エリア（モード切替・新規作成）を内包。 */}
      <GroupListPanel>
        <GroupListToolbar
          mode={mode}
          hasHq={hasHq}
          onModeChange={handleModeChange}
        />
        {/* タブ・検索・一覧は後続 Issue（G3〜G8）で詰める。 */}
      </GroupListPanel>
    </div>
  );
}

export default GroupListPage;
