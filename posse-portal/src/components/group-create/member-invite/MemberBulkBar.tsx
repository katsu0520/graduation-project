"use client";

type MemberBulkBarProps = {
  filteredCount: number;
  invitedCount: number;
  allSelected: boolean;
  someSelected: boolean;
  onToggleSelectAll: (checked: boolean) => void;
  onBulkSetCanEdit: (canEdit: boolean) => void;
  onBulkRemove: () => void;
};

function MemberBulkBar({
  filteredCount,
  invitedCount,
  allSelected,
  someSelected,
  onToggleSelectAll,
  onBulkSetCanEdit,
  onBulkRemove,
}: MemberBulkBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#e5e8ea] bg-[#f7f9fa] px-3.5 py-2.5">
      <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#2b2b2b]">
        <input
          type="checkbox"
          className="size-4 accent-[#0071bc]"
          checked={allSelected}
          ref={(el) => {
            if (el) el.indeterminate = !allSelected && someSelected;
          }}
          onChange={(e) => onToggleSelectAll(e.target.checked)}
        />
        <span>表示中のすべてを招待する（{filteredCount}人）</span>
      </label>
      <div className="h-5 w-px bg-[#e5e8ea]" />
      <span className="text-[13px] text-[#8a8a8a]">招待中 {invitedCount} 人</span>
      <div className="ml-auto flex flex-wrap items-center gap-2">
        <span className="text-[13px] text-[#8a8a8a]">招待した人へ一括設定：</span>
        <button
          type="button"
          onClick={() => onBulkSetCanEdit(true)}
          className="rounded-md border border-[#0071bc] px-3.5 py-1.5 text-[13px] font-bold text-[#0071bc] hover:bg-[#e5f2fa]"
        >
          編集権限を付ける
        </button>
        <button
          type="button"
          onClick={() => onBulkSetCanEdit(false)}
          className="rounded-md border border-[#e5e8ea] px-3.5 py-1.5 text-[13px] font-bold text-[#6b7280] hover:bg-[#f0f3f5]"
        >
          編集権限を外す
        </button>
        <button
          type="button"
          onClick={onBulkRemove}
          className="rounded-md border border-[#e5e8ea] px-3.5 py-1.5 text-[13px] font-bold text-[#6b7280] hover:bg-[#f0f3f5]"
        >
          招待から外す
        </button>
      </div>
    </div>
  );
}

export default MemberBulkBar;
