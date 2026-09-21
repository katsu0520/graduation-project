"use client";

import Modal from "@/components/common/Modal";
import type { GroupMember } from "@/types/group";

type MemberListModalProps = {
  groupName: string;
  members: GroupMember[];
  onClose: () => void;
};

function MemberListModal({
  groupName,
  members,
  onClose,
}: MemberListModalProps) {
  return (
    <Modal title={`メンバー一覧（${groupName}）`} onClose={onClose}>
      <div className="flex flex-col">
        {members.map((member) => (
          <div
            key={member.id}
            className="flex items-center justify-between gap-3 border-b border-[#e5e8ea] py-2.5 last:border-b-0"
          >
            <span className="text-[15px] font-semibold text-[#2b2b2b]">
              {member.posse} {member.term} {member.name}
            </span>
            {member.canEdit && (
              <span className="inline-flex rounded bg-[#e5f2fa] px-2 py-0.5 text-xs font-semibold text-[#0071bc]">
                編集権限あり
              </span>
            )}
          </div>
        ))}
      </div>
    </Modal>
  );
}

export default MemberListModal;
