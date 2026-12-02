"use client";

// ユーザー一覧のキーワード検索欄（元HTML の .filter-search）。
// 名前・読み仮名・メールアドレスの部分一致。入力のたびに親へ値を渡す。

type UserSearchBoxProps = {
  value: string;
  onChange: (value: string) => void;
};

function UserSearchBox({ value, onChange }: UserSearchBoxProps) {
  return (
    // 元: .filter-search（flex:1 / min-w:220 / max-w:420 / h:40 / px:14 / border / radius:10）
    // フォーカス時は border を brand、外側に 3px のリング（rgba(22,131,216,.12)）
    <label className="border-border text-muted focus-within:border-brand flex h-[40px] max-w-[420px] min-w-[220px] flex-1 items-center gap-[8px] rounded-[10px] border bg-white px-[14px] focus-within:shadow-[0_0_0_3px_rgba(22,131,216,0.12)]">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="size-[17px] shrink-0"
      >
        <path d="m21 21-4.34-4.34" />
        <circle cx="11" cy="11" r="8" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="名前・メールアドレスで検索"
        autoComplete="off"
        aria-label="ユーザーを検索"
        className="text-text min-w-0 flex-1 border-0 bg-transparent text-[14px] outline-0"
      />
    </label>
  );
}

export default UserSearchBox;
