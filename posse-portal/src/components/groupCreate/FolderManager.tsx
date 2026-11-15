"use client";

// フォルダ管理タブ（元HTML #fm-root）。
// 今回はカードの見出しと説明文まで。ツリーと編集操作は Issue8 で実装する。

import GroupCreateSection from "@/components/groupCreate/GroupCreateSection";
import { SectionIcon } from "@/components/groupCreate/icons";

function FolderManager() {
  return (
    <GroupCreateSection
      overHero
      icon={<SectionIcon name="folder" />}
      title="格納先フォルダ"
      description="グループを格納するフォルダを、作成・編集します。変更はすぐに反映されます。"
    />
  );
}

export default FolderManager;
