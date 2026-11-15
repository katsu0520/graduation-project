"use client";

// グループ作成・フォルダ管理ページの全体（元HTML .scroll-area 配下）。
// 構成: page-hero → 戻るリンク → .seg.page-tabs → #page-root（作成） / #fm-root（フォルダ管理）
//
// タブを切り替えても、非表示側のタブは hidden で隠すだけでアンマウントしない。
// これにより後続Issueで追加するフォームの入力内容（各コンポーネント内の state）が、
// フォルダ管理タブを開いて戻ってきても保たれる。

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import PageHero from "@/components/common/PageHero";
import GroupCreateTabs, {
  type GroupCreateTab,
} from "@/components/groupCreate/GroupCreateTabs";
import GroupCreateForm from "@/components/groupCreate/GroupCreateForm";
import FolderManager from "@/components/groupCreate/FolderManager";
import GroupCreateToast from "@/components/groupCreate/GroupCreateToast";
import type { FolderItem } from "@/types/group";
import type { MemberCandidate } from "@/types/profile";

const HERO: Record<GroupCreateTab, { title: string; description: string }> = {
  create: {
    title: "グループ作成",
    description:
      "新しいグループを作成します。名前・説明・格納先フォルダ・メンバーが必要です。",
  },
  folders: {
    title: "フォルダ管理",
    description: "グループを格納するフォルダを、作成・編集します。",
  },
};

type GroupCreateViewProps = {
  initialTab: GroupCreateTab;
  // 今日の日付（YYYY-MM-DD・日本時間）。サーバーで決めて渡し、表示のずれを防ぐ。
  today: string;
  // 格納先フォルダの一覧。フォルダ管理（Issue8）と共通のデータ。
  folders: FolderItem[];
  // 招待できるメンバーの名簿。
  candidates: MemberCandidate[];
};

function GroupCreateView({
  initialTab,
  today,
  folders,
  candidates,
}: GroupCreateViewProps) {
  const [tab, setTab] = useState<GroupCreateTab>(initialTab);
  // 画面下に出す通知（null で非表示）。
  const [toast, setToast] = useState<string | null>(null);
  const dismissToast = useCallback(() => setToast(null), []);
  // 「続けて作成する」でフォームを作り直すためのキー（元HTML は location.reload）。
  const [formKey, setFormKey] = useState(0);

  // タブに合わせてブラウザのタイトルと URL（?tab=folders）を更新する（元HTML setPageTab）。
  // 再レンダーやスクロール位置を変えないよう、router ではなく history.replaceState を使う。
  useEffect(() => {
    document.title = "POSSE PORT - " + HERO[tab].title;
    const url = tab === "folders" ? "?tab=folders" : window.location.pathname;
    window.history.replaceState(window.history.state, "", url);
  }, [tab]);

  const hero = HERO[tab];

  return (
    // 元: .scroll-area
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      <PageHero title={hero.title} description={hero.description} />

      {/* 元: .back-link { relative / z-1 / inline-flex / items-center / gap:6px / self-start /
              margin-bottom:-10px / 13.5px / 700 / #1683D8 } :hover { underline } svg { 15px } */}
      <Link
        href="/group"
        className="relative z-[1] -mb-[10px] inline-flex items-center gap-[6px] self-start text-[13.5px] leading-[normal] font-bold text-[#1683D8] hover:underline"
      >
        <svg
          className="size-[15px]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m15 18-6-6 6-6" />
        </svg>
        グループ一覧に戻る
      </Link>

      <GroupCreateTabs activeTab={tab} onChange={setTab} />

      {/* 元: #page-root（グループ作成タブ） */}
      <div
        role="tabpanel"
        id="group-create-panel-create"
        aria-labelledby="group-create-tab-create"
        hidden={tab !== "create"}
        className={tab === "create" ? "flex flex-col gap-[22px]" : "hidden"}
      >
        <GroupCreateForm
          key={formKey}
          onRestart={() => setFormKey((k) => k + 1)}
          today={today}
          folders={folders}
          candidates={candidates}
          onToast={setToast}
          onOpenFolderManager={() => setTab("folders")}
        />
      </div>

      {/* 元: #fm-root（フォルダ管理タブ） */}
      <div
        role="tabpanel"
        id="group-create-panel-folders"
        aria-labelledby="group-create-tab-folders"
        hidden={tab !== "folders"}
        className={tab === "folders" ? "flex flex-col gap-[22px]" : "hidden"}
      >
        <FolderManager />
      </div>

      <GroupCreateToast message={toast} onDismiss={dismissToast} />
    </div>
  );
}

export default GroupCreateView;
