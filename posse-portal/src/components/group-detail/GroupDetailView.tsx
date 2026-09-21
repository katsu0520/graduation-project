"use client";

import { useState } from "react";
import GroupCardSection from "./GroupCardSection";
import GroupHeader from "./GroupHeader";
import GroupTaskList from "./GroupTaskList";
import GroupNoticeList from "./GroupNoticeList";
import MemberListModal from "./MemberListModal";
import type { GroupDetail } from "@/types/group";

type GroupDetailViewProps = {
  group: GroupDetail;
};

function GroupDetailView({ group }: GroupDetailViewProps) {
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);

  return (
    <>
      <GroupHeader
        name={group.name}
        subtitle={group.subtitle}
        onOpenMembers={() => setIsMemberModalOpen(true)}
      />

      <GroupCardSection title="グループについて">
        <p className="text-[15px] leading-[1.7] text-[#4b5563]">
          {group.description}
        </p>
      </GroupCardSection>

      <GroupCardSection title="タスク一覧">
        <GroupTaskList tasks={group.tasks} />
      </GroupCardSection>

      <GroupCardSection title="お知らせ一覧">
        <GroupNoticeList notices={group.notices} />
      </GroupCardSection>

      {isMemberModalOpen && (
        <MemberListModal
          groupName={group.name}
          members={group.members}
          onClose={() => setIsMemberModalOpen(false)}
        />
      )}
    </>
  );
}

export default GroupDetailView;
