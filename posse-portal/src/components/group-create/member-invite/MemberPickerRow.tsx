"use client";

import { roleTagClass } from "./constants";
import type { InvitedMember, RosterMember } from "@/types/roster";

type MemberPickerRowProps = {
  member: RosterMember;
  invited?: InvitedMember;
  onToggle: (id: string, checked: boolean) => void;
  onSetCanEdit: (id: string, canEdit: boolean) => void;
};

function MemberPickerRow({
  member,
  invited,
  onToggle,
  onSetCanEdit,
}: MemberPickerRowProps) {
  const isSelected = Boolean(invited);

  return (
    <div
      className={`flex items-center gap-3 border-b border-[#e5e8ea] px-3.5 py-2.5 last:border-b-0 ${
        isSelected ? "bg-[#f4faff]" : "bg-white"
      }`}
    >
      <input
        type="checkbox"
        className="size-4 shrink-0 accent-[#0071bc]"
        checked={isSelected}
        onChange={(e) => onToggle(member.id, e.target.checked)}
      />
      <div className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-[#e5f2fa] text-[13px] font-bold text-[#0071bc]">
        {member.name.charAt(0)}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[14.5px] font-semibold text-[#2b2b2b]">
          {member.name}
        </span>
        <span className="text-xs text-[#8a8a8a]">
          {member.posse} {member.term}・{member.phase}・{member.email}
        </span>
      </div>
      <span
        className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${roleTagClass(member.role)}`}
      >
        {member.role}
      </span>
      <label
        className={`flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-1.5 text-[13.5px] font-semibold ${
          isSelected
            ? "cursor-pointer border-[#cfe6f5] bg-white text-[#0071bc]"
            : "cursor-default border-[#eef0f2] bg-[#fafbfd] text-[#b8bdc2]"
        }`}
      >
        <input
          type="checkbox"
          className="size-[15px] accent-[#0071bc]"
          checked={invited ? invited.canEdit : false}
          disabled={!isSelected}
          onChange={(e) => onSetCanEdit(member.id, e.target.checked)}
        />
        <span>編集権限</span>
      </label>
    </div>
  );
}

export default MemberPickerRow;
