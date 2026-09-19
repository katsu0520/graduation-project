"use client";

import { useState } from "react";
import CreateGroupButton from "@/components/group/CreateGroupButton";
import GroupPageContainer from "@/components/group/GroupPageContainer";
import HqMode from "@/components/group/HqMode";
import ModeSegment from "@/components/group/ModeSegment";
import PosseMode from "@/components/group/PosseMode";
import type { GroupModeKey, GroupTabKey } from "@/components/group/types";

// モード×タブごとの説明文（HTML版 descByModeTab 相当）
const descByModeTab: Record<string, string> = {
  "posse-groups": "自分に閲覧権限があるグループが表示されています。",
  "posse-archive": "過去の、自分に閲覧権限があったグループが表示されます。",
  "hq-groups": "本部生として、全POSSE（①〜③）のグループを閲覧できます。",
  "hq-archive":
    "本部生として、全POSSE・全タームの過去のグループを閲覧できます。",
};

export default function GroupsPage() {
  const [mode, setMode] = useState<GroupModeKey>("posse");
  const [tab, setTab] = useState<GroupTabKey>("groups");

  const changeMode = (next: GroupModeKey) => {
    setMode(next);
    // モード切替時はタブをグループに戻す
    setTab("groups");
  };

  const desc = descByModeTab[`${mode}-${tab}`];

  return (
    <GroupPageContainer>
      {/* ページ見出し（説明文はモード×タブで切替） */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h1 className="mb-1.5 text-[26px] font-bold text-[#2b2b2b]">
            グループ一覧
          </h1>
          <p className="text-sm text-[#8A8A8A]">{desc}</p>
        </div>
        <CreateGroupButton />
      </div>

      {/* モード切替 */}
      <ModeSegment mode={mode} onChange={changeMode} />

      {/* モード別の中身（実装を分ける） */}
      {mode === "posse" ? (
        <PosseMode onTabChange={setTab} />
      ) : (
        <HqMode onTabChange={setTab} />
      )}
    </GroupPageContainer>
  );
}
