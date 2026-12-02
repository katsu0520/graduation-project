"use client";

// ユーザー管理ページの全体レイアウト（元HTML の .scroll-area 配下）。
// 構成: page-hero → 一覧カード（.card-section.over-hero）。
//
// 実装の進め方（Issue 対応）:
//   U1: 画面全体のレイアウトとページタイトル（ヒーロー + 一覧カードの枠）
//   U2: 一覧テーブル / U3: キーワード検索 / U4: 詳細条件
//   U5: 並べ替えとページ送り / U6: タブと履歴 / U7: 操作メニュー / U8: ロール変更モーダル / U9: 退会確認モーダル ← いまここ
//   U7〜U10: 操作メニュー・モーダル・結果の反映
//
// 状態:
//   criteria  : 絞り込み条件（キーワード・所属POSSE・フェーズ・ロール）
//   isAdvOpen : 詳細条件パネルの開閉
//   sortKey   : 並び順
//   page      : 現在ページ（1 始まり）。条件・並び順を変えたら 1 へ戻す
//   tab       : 表示中のタブ（ユーザー一覧 / 履歴）
//   now       : 履歴の基準時刻。SSR とのずれ（hydration 不一致）を避けるためマウント後に決める
//
// サイドバー / ヘッダーは (main)/layout.tsx が付与するため、ここでは本体のみ描画する。

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import PageHero from "@/components/common/PageHero";
import {
  UserAdvancedPanel,
  UserAdvancedToggle,
} from "@/components/users/UserAdvancedFilter";
import UserHistoryList from "@/components/users/UserHistoryList";
import UserListTable from "@/components/users/UserListTable";
import UserPager from "@/components/users/UserPager";
import { type UserRowAction } from "@/components/users/UserRowMenu";
import UserRoleModal from "@/components/users/UserRoleModal";
import UserWithdrawModal from "@/components/users/UserWithdrawModal";
import UserSearchBox from "@/components/users/UserSearchBox";
import UserSortSelect from "@/components/users/UserSortSelect";
import UserTabs, { type UserTab } from "@/components/users/UserTabs";
import { DUMMY_USERS } from "@/lib/dummy/userManagement.data";
import { createDummyHistory, recentHistory } from "@/lib/userHistory";
import { filterUsers } from "@/lib/userFilter";
import { sortUsers, USER_PAGE_SIZE, type UserSortKey } from "@/lib/userSort";
import {
  EMPTY_USER_FILTER,
  type UserFilterCriteria,
} from "@/types/userManagement";

// 履歴の基準時刻。サーバー描画時は null、クライアントでは初回に 1 度だけ決める。
// useSyncExternalStore により hydration 不一致を避ける（時刻・タイムゾーンが SSR と異なるため）。
let clientNow: number | null = null;
const subscribeNever = () => () => {};
const getClientNow = () => (clientNow ??= Date.now());
const getServerNow = () => null;

function UserManagementView() {
  const [criteria, setCriteria] =
    useState<UserFilterCriteria>(EMPTY_USER_FILTER);
  const [isAdvOpen, setIsAdvOpen] = useState(false);
  const [sortKey, setSortKey] = useState<UserSortKey>("kana");
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState<UserTab>("users");
  const now = useSyncExternalStore(subscribeNever, getClientNow, getServerNow);
  const advPanelId = useId();
  const listRef = useRef<HTMLDivElement>(null);

  // 絞り込み → 並べ替え → 現在ページ分を切り出す。
  const sortedUsers = useMemo(
    () => sortUsers(filterUsers(DUMMY_USERS, criteria), sortKey),
    [criteria, sortKey],
  );
  const totalPages = Math.max(
    1,
    Math.ceil(sortedUsers.length / USER_PAGE_SIZE),
  );
  const currentPage = Math.min(page, totalPages);
  const pageUsers = sortedUsers.slice(
    (currentPage - 1) * USER_PAGE_SIZE,
    currentPage * USER_PAGE_SIZE,
  );

  // 条件・並び順の変更は 1 ページ目へ戻す。
  const handleCriteriaChange = (next: UserFilterCriteria) => {
    setCriteria(next);
    setPage(1);
  };
  const handleSortChange = (next: UserSortKey) => {
    setSortKey(next);
    setPage(1);
  };
  // 行の操作メニューで選ばれた操作と対象ユーザー（U8: ロール変更モーダル / U9: 退会確認モーダルが参照する）。
  const [rowAction, setRowAction] = useState<{
    action: UserRowAction;
    userId: string;
  } | null>(null);
  const handleRowAction = (action: UserRowAction, userId: string) =>
    setRowAction({ action, userId });
  // ロール変更モーダルの対象。確定したロールの反映（一覧・履歴・トースト）は U10 で行う。
  const roleTarget =
    rowAction?.action === "role"
      ? (DUMMY_USERS.find((u) => u.id === rowAction.userId) ?? null)
      : null;
  // 退会確認モーダルの対象。確定時の削除・履歴追加・トーストは U10 で行う。
  const withdrawTarget =
    rowAction?.action === "withdraw"
      ? (DUMMY_USERS.find((u) => u.id === rowAction.userId) ?? null)
      : null;
  const closeRowAction = () => setRowAction(null);
  const handleRoleConfirm = () => closeRowAction();
  const handleWithdrawConfirm = () => closeRowAction();
  const handlePageChange = (next: number) => {
    setPage(next);
    listRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  // 履歴：過去 1 週間ぶんを新しい順に。
  const historyEntries = useMemo(
    () => (now === null ? [] : recentHistory(createDummyHistory(now), now)),
    [now],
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
        <UserTabs
          activeTab={tab}
          onChange={setTab}
          userCount={DUMMY_USERS.length}
          historyCount={historyEntries.length}
        />
        {tab === "users" ? (
          <div
            role="tabpanel"
            id="user-panel-users"
            aria-labelledby="user-tab-users"
            className="flex flex-col gap-[16px]"
          >
            {/* 元: .filter-row ( flex / items-center / gap:10px / wrap ) */}
            <div className="flex flex-wrap items-center gap-[10px]">
              <UserSearchBox
                value={criteria.keyword}
                onChange={(keyword) =>
                  handleCriteriaChange({ ...criteria, keyword })
                }
              />
              <UserAdvancedToggle
                isOpen={isAdvOpen}
                onToggle={() => setIsAdvOpen((v) => !v)}
                panelId={advPanelId}
              />
              <UserSortSelect value={sortKey} onChange={handleSortChange} />
            </div>
            <UserAdvancedPanel
              id={advPanelId}
              isOpen={isAdvOpen}
              criteria={criteria}
              onChange={handleCriteriaChange}
              onClear={() => handleCriteriaChange(EMPTY_USER_FILTER)}
            />
            <div ref={listRef} className="flex flex-col gap-[16px]">
              <UserListTable
                users={pageUsers}
                totalCount={sortedUsers.length}
                onRowAction={handleRowAction}
              />
            </div>
            <UserPager
              currentPage={currentPage}
              pageSize={USER_PAGE_SIZE}
              totalCount={sortedUsers.length}
              onPageChange={handlePageChange}
            />
          </div>
        ) : (
          <div
            role="tabpanel"
            id="user-panel-history"
            aria-labelledby="user-tab-history"
            className="flex flex-col gap-[16px]"
          >
            {now !== null && (
              <UserHistoryList entries={historyEntries} now={now} />
            )}
          </div>
        )}
      </section>

      {roleTarget && (
        <UserRoleModal
          key={roleTarget.id}
          user={roleTarget}
          onClose={closeRowAction}
          onConfirm={handleRoleConfirm}
        />
      )}
      {withdrawTarget && (
        <UserWithdrawModal
          key={withdrawTarget.id}
          user={withdrawTarget}
          onClose={closeRowAction}
          onConfirm={handleWithdrawConfirm}
        />
      )}
    </div>
  );
}

export default UserManagementView;
