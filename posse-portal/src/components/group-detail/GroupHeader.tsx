type GroupHeaderProps = {
  name: string;
  subtitle: string;
  onOpenMembers: () => void;
};

function GroupHeader({ name, subtitle, onOpenMembers }: GroupHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#0071bc] text-lg text-white">
          👥
        </div>
        <div className="flex flex-col gap-0.5">
          <div className="text-2xl font-bold whitespace-nowrap text-[#2b2b2b]">
            {name}
          </div>
          <div className="whitespace-nowrap text-[#8a8a8a]">{subtitle}</div>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenMembers}
        className="shrink-0 rounded-md border border-[#e5e8ea] bg-white px-4 py-2 font-semibold whitespace-nowrap text-[#2b2b2b] hover:bg-[#f0f3f5]"
      >
        メンバー一覧
      </button>
    </div>
  );
}

export default GroupHeader;
