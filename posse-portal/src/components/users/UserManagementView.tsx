"use client";

// ユーザー管理ページの全体レイアウト（元HTML の .scroll-area 配下）。
// 構成: page-hero → 一覧カード（.card-section.over-hero）。
//
// 実装の進め方（Issue 対応）:
//   U1: 画面全体のレイアウトとページタイトル（ヒーロー + 一覧カードの枠）
//   U2: 一覧テーブル / U3: キーワード検索 ← いまここ
//   U2〜U6: カード内のタブ・一覧テーブル・検索・絞り込み・並べ替え・履歴
//   U7〜U10: 操作メニュー・モーダル・結果の反映
//
// サイドバー / ヘッダーは (main)/layout.tsx が付与するため、ここでは本体のみ描画する。

import { useEffect, useMemo, useState } from "react";
import PageHero from "@/components/common/PageHero";
import UserListTable from "@/components/users/UserListTable";
import UserSearchBox from "@/components/users/UserSearchBox";
import { DUMMY_USERS } from "@/lib/dummy/userManagement.data";
import { filterUsers } from "@/lib/userFilter";

function UserManagementView() {
  // キーワード検索（U3）。名前・読み仮名・メールアドレスの部分一致。
  const [keyword, setKeyword] = useState("");
  const filteredUsers = useMemo(
    () => filterUsers(DUMMY_USERS, keyword),
    [keyword],
  );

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
        {/* 元: .filter-row ( flex / items-center / gap:10px / wrap )。U4・U5 で詳細条件・並び順を追加する。 */}
        <div className="flex flex-wrap items-center gap-[10px]">
          <UserSearchBox value={keyword} onChange={setKeyword} />
        </div>
        <UserListTable
          users={filteredUsers}
          totalCount={filteredUsers.length}
        />
      </section>
    </div>
  );
}

export default UserManagementView;
