"use client";

import type { InvitedMember } from "@/types/roster";

type SelectedMembersPanelProps = {
  invited: Record<string, InvitedMember>;
  invitedIds: string[];
  onRemove: (id: string) => void;
  onClearAll: () => void;
};

function SelectedMembersPanel({
  invited,
  invitedIds,
  onRemove,
  onClearAll,
}: SelectedMembersPanelProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-bold text-[#8a8a8a]">
          このグループを見られるメンバー（{invitedIds.length}人）
        </span>
        <button
          type="button"
          onClick={onClearAll}
          className="rounded-md border border-[#e5e8ea] px-3.5 py-1.5 text-[13px] font-bold text-[#6b7280] hover:bg-[#f0f3f5]"
        >
          すべて解除
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {invitedIds.length === 0 ? (
          <span className="text-[13.5px] text-[#8a8a8a]">
            まだ誰も招待されていません。チェックを入れた人だけがこのグループを見られます。
          </span>
        ) : (
          invitedIds.map((id) => {
            const { member, canEdit } = invited[id];
            return (
              <span
                key={id}
                className="inline-flex items-center gap-2 rounded-full border border-[#e5e8ea] bg-[#f7f9fa] py-1.5 pr-2 pl-3.5 text-[13.5px] text-[#2b2b2b]"
              >
                {member.posse} {member.term} {member.name}
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    canEdit
                      ? "bg-[#e5f2fa] text-[#0071bc]"
                      : "bg-[#f3f4f6] text-[#4b5563]"
                  }`}
                >
                  {canEdit ? "編集権限" : "閲覧のみ"}
                </span>
                <button
                  type="button"
                  onClick={() => onRemove(id)}
                  aria-label="招待から外す"
                  className="flex size-[18px] shrink-0 items-center justify-center rounded-full border-none bg-[#e5e8ea] text-xs text-[#6b7280] hover:bg-[#ff5c5c] hover:text-white"
                >
                  ✕
                </button>
              </span>
            );
          })
        )}
      </div>
    </div>
  );
}

export default SelectedMembersPanel;
