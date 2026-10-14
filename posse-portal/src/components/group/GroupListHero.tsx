"use client";

// グループ一覧ページ上部のヒーロー（元HTML の .page-hero 一式）。
// タイトルは固定「グループ一覧」、説明文は表示モード・タブに応じて変わる（元HTML HERO_DESC）。
//
// ヒーローの見た目（マスク付き背景・はみ出し配置・画像フォールバック）は、
// 他ページと共通の PageHero をそのまま再利用する（元HTML でも .page-hero は共通デザイン）。
// 説明文の出し分けだけをこのコンポーネントの責務にする。

import PageHero from "@/components/common/PageHero";

type GroupListHeroProps = {
  // モード・タブに応じた説明文（元HTML HERO_DESC[key()]）。
  description: string;
};

function GroupListHero({ description }: GroupListHeroProps) {
  return <PageHero title="グループ一覧" description={description} />;
}

export default GroupListHero;
