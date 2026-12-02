"use client";

// ユーザー管理ページの全体レイアウト（元HTML の .scroll-area 配下）。
// 構成: page-hero → 一覧カード（.card-section.over-hero）。
//
// 実装の進め方（Issue 対応）:
//   U1: 画面全体のレイアウトとページタイトル（ヒーロー + 一覧カードの枠）← いまここ
//   U2〜U6: カード内のタブ・一覧テーブル・検索・絞り込み・並べ替え・履歴
//   U7〜U10: 操作メニュー・モーダル・結果の反映
//
// サイドバー / ヘッダーは (main)/layout.tsx が付与するため、ここでは本体のみ描画する。

import { useEffect } from "react";
import PageHero from "@/components/common/PageHero";
import UserListTable from "@/components/users/UserListTable";
import { DUMMY_USERS } from "@/lib/dummy/userManagement.data";

function UserManagementView() {
  // 元HTML の <title>。
  useEffect(() => {
    document.title = "POSSE PORT - ユーザー管理";
  }, []);

  return (
    // 元: .scroll-area ( flex-col / gap:22px / padding:22px 32px 40px / min-w:0 / overflow-x:hidden )
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      <PageHero
        title="ユーザー管理"
        description="全POSSE生のアカウント情報を確認・管理できます。"
      />

      {/* 元: .card-section.over-hero（ヒーロー背景の上に重なる半透明白カード。
          border / radius:16 / shadow-sky / padding:22 / gap:16。
          後勝ちの上書きにより overflow は visible（操作メニュー等がはみ出せるように）） */}
      <section
        aria-label="ユーザー一覧"
        className="border-border relative z-[1] flex min-w-0 flex-col gap-[16px] rounded-[16px] border bg-white/90 p-[22px] shadow-[0_6px_22px_rgba(191,231,250,0.9)] backdrop-blur-[8px]"
      >
        {/* U3〜U6 で、タブ・検索・絞り込み・ページ送りを追加する。 */}
        <UserListTable users={DUMMY_USERS} totalCount={DUMMY_USERS.length} />
      </section>
    </div>
  );
}

export default UserManagementView;
