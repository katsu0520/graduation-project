"use client";

type MemberSearchBarProps = {
  keyword: string;
  onKeywordChange: (value: string) => void;
  resultCount: number;
  isFilterOpen: boolean;
  onToggleFilter: () => void;
};

function MemberSearchBar({
  keyword,
  onKeywordChange,
  resultCount,
  isFilterOpen,
  onToggleFilter,
}: MemberSearchBarProps) {
  return (
    <div className="flex items-center gap-3 p-4">
      <div className="flex h-[42px] min-w-0 flex-1 items-center gap-2 rounded-lg border border-[#e5e8ea] bg-[#f7f9fa] px-3.5">
        <span className="shrink-0 text-[#8a8a8a]">🔍</span>
        <input
          type="text"
          value={keyword}
          onChange={(e) => onKeywordChange(e.target.value)}
          placeholder="名前・メールアドレスで検索"
          className="min-w-0 flex-1 bg-transparent text-[15px] text-[#2b2b2b] placeholder:text-[#8a8a8a] outline-none"
        />
      </div>
      <button
        type="button"
        onClick={onToggleFilter}
        className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 px-4 py-2 text-[15px] font-bold ${
          isFilterOpen
            ? "border-[#0071bc] text-[#0071bc]"
            : "border-[#e5e8ea] text-[#2b2b2b]"
        }`}
      >
        <span className="text-[11px]">{isFilterOpen ? "▲" : "▼"}</span>
        詳細条件
      </button>
      <span className="shrink-0 text-sm whitespace-nowrap text-[#6b7280]">
        {resultCount} 件
      </span>
    </div>
  );
}

export default MemberSearchBar;
