"use client";

// グループ詳細画面の全体レイアウト（元HTML グループ詳細モックの .scroll-area 配下 + renderPage()）。
// 構成（元HTML）: page-hero → グループについて → やること → お知らせ。
//
// 実装の進め方（Issue 対応）:
//   D1: ページ構成と基本情報（本コンポーネント + GroupDetailAbout + groupDetail.data.ts）←済
//   D2: メンバー一覧（ボタンからモーダル。GroupMemberModal）←いまここ
//   D3: やること一覧と詳細
//   D4: お知らせ一覧と詳細
//   D5: コメント機能
//
// D1 の責務:
//   - ヒーロー（グループ名 + サブタイトル。背景はグループ画像/色面）
//   - 「グループについて」（説明・人数・期間・メンバーボタン枠）
//   - 「やること」「お知らせ」は見出し付きの空枠（D3〜D5 で中身を実装）
//   - 不明な id のときの not-found 表示
//
// レイアウト（Sidebar / Header）は app/layout.tsx が全ルート共通で付与する。

import { useState } from "react";
import PageHero from "@/components/common/PageHero";
import GroupDetailAbout from "@/components/groupDetail/GroupDetailAbout";
import GroupMemberModal from "@/components/groupDetail/GroupMemberModal";
import { getGroupDetail } from "@/lib/dummy/groupDetail.data";

// 白いカード枠（元HTML .card-section）。説明・やること・お知らせ各セクションの共通外枠。
// over-hero=true のときはヒーローに重なる半透明白 + ぼかし（元 .card-section.over-hero）。
function CardSection({
  children,
  overHero = false,
}: {
  children: React.ReactNode;
  overHero?: boolean;
}) {
  const base =
    "border-border relative z-[1] flex min-w-0 flex-col gap-[16px] overflow-hidden rounded-[16px] border p-[22px] shadow-[0_6px_22px_rgba(191,231,250,0.9)]";
  const bg = overHero
    ? "bg-white/90 backdrop-blur-[8px]"
    : "bg-card";
  return <section className={`${base} ${bg}`}>{children}</section>;
}

type GroupDetailPageProps = {
  // クエリ ?id= で渡されるグループ ID（元HTML groupId）。
  groupId?: string;
};

function GroupDetailPage({ groupId }: GroupDetailPageProps) {
  const group = getGroupDetail(groupId);

  // メンバー一覧モーダルの開閉（元HTML openMemberModal / closeMemberModal）。
  const [memberOpen, setMemberOpen] = useState(false);

  // 不明な id（データ未用意）のとき: ヒーローは汎用タイトル、本文に not-found を出す。
  if (!group) {
    return (
      <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
        <PageHero title="グループ詳細" description="" />
        <CardSection overHero>
          <div className="text-muted py-[36px] text-center leading-[1.9]">
            <strong className="text-text mb-[4px] block text-[16px]">
              このグループの詳細はまだ用意されていません
            </strong>
            グループ一覧から、ほかのグループをお選びください。
            <br />
            <a href="/group" className="text-brand font-bold underline">
              グループ一覧へ戻る
            </a>
          </div>
        </CardSection>
      </div>
    );
  }

  return (
    // 元: .scroll-area（flex-col / gap:22px / padding:22px 32px 40px / min-w:0 / overflow-x:hidden）
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      {/* ヒーロー: グループ名 + サブタイトル。背景はグループ画像（無ければグラデ） */}
      <PageHero
        title={group.name}
        description={group.subtitle}
        imageSrc={group.img}
      />

      {/* グループについて（ヒーローに重なる半透明カード） */}
      <CardSection overHero>
        <GroupDetailAbout
          group={group}
          onOpenMembers={() => setMemberOpen(true)}
        />
      </CardSection>

      {/* やること（D3 で中身を実装。D1 は見出し付きの空枠） */}
      <CardSection>
        <div className="flex flex-wrap items-center gap-[10px]">
          <div className="text-text flex items-center gap-[8px] text-[17px] font-extrabold">
            <CheckIcon />
            やること
          </div>
        </div>
        <div className="text-muted border-border rounded-[12px] border px-[20px] py-[30px] text-center text-[14px]">
          やること一覧は準備中です
        </div>
      </CardSection>

      {/* お知らせ（D4 で中身を実装。D1 は見出し付きの空枠） */}
      <CardSection>
        <div className="flex flex-wrap items-center gap-[10px]">
          <div className="text-text flex items-center gap-[8px] text-[17px] font-extrabold">
            <BellIcon />
            お知らせ
          </div>
        </div>
        <div className="text-muted border-border rounded-[12px] border px-[20px] py-[30px] text-center text-[14px]">
          お知らせ一覧は準備中です
        </div>
      </CardSection>

      {/* メンバー一覧モーダル（D2。ボタンから開閉） */}
      <GroupMemberModal
        group={group}
        isOpen={memberOpen}
        onClose={() => setMemberOpen(false)}
      />
    </div>
  );
}

// チェックアイコン（元HTML ICON.check）。
function CheckIcon() {
  return (
    <svg
      className="text-brand h-[20px] w-[20px] shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21.801 10A10 10 0 1 1 17 3.335" />
      <path d="m9 11 3 3L22 4" />
    </svg>
  );
}

// ベルアイコン（元HTML ICON.bell）。
function BellIcon() {
  return (
    <svg
      className="text-brand h-[20px] w-[20px] shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.268 21a2 2 0 0 0 3.464 0" />
      <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
    </svg>
  );
}

export default GroupDetailPage;
