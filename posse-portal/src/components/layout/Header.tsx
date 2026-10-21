// 新デザインのヘッダー。元デザインの .header / .search-box / .header-right / .user-info を再現。

import { getHeaderProfile } from "@/lib/repository/profileRepository";

// ロールバッジの配色（背景 / 文字 / 枠を個別指定）。
//   本部 : 薄い青灰背景 #EEF3F8 / 灰青文字 #4F6A85 / 薄枠 #D6E0EA
//   サバリ: 白地 #FFFFFF    / 灰色文字 #6C8097 / 薄枠 #DCE5EE
const ROLE_BADGES: Record<string, { label: string; className: string }> = {
  サバリ: {
    label: "サバリ",
    className: "border border-[#DCE5EE] bg-white text-[#6C8097]",
  },
  本部: {
    label: "本部",
    className: "border border-[#D6E0EA] bg-[#EEF3F8] text-[#4F6A85]",
  },
};

const TERM_LABELS: Record<"necchu" | "kessoku", string> = {
  necchu: "熱中ターム",
  kessoku: "結束ターム",
};

// 虫眼鏡（lucide search）
function SearchIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[18px] shrink-0"
      aria-hidden="true"
    >
      <path d="m21 21-4.34-4.34" />
      <circle cx="11" cy="11" r="8" />
    </svg>
  );
}

// 元デザインの区切り「・」（.user-info-sep: color border, 13px）。
// コンポーネントではなく要素を返すヘルパにして、render 中のコンポーネント生成を避ける。
function sep() {
  return (
    <span className="text-border text-[13px]" aria-hidden="true">
      ・
    </span>
  );
}

async function Header() {
  const profile = await getHeaderProfile();
  const badgeRoleNames = profile.roleNames.filter(
    (roleName) => ROLE_BADGES[roleName],
  );

  return (
    // .header: h:66px, bg:#fff, border-bottom:1px, flex, space-between, padding:0 28px, gap:20px
    <header className="border-border flex h-[66px] shrink-0 items-center justify-between gap-[20px] border-b bg-white px-[28px]">
      {/* .search-box: flex:1, max-w:420px, gap:8px, bg:mist, radius:20px, padding:9px 16px, muted, 14px */}
      <div className="bg-mist text-muted flex max-w-[420px] flex-1 items-center gap-[8px] rounded-[20px] px-[16px] py-[9px] text-[14px]">
        <SearchIcon />
        <span>グループ・お知らせ・キーワードで検索</span>
      </div>

      {/* .header-right: gap:18px */}
      <div className="flex shrink-0 items-center gap-[18px]">
        {/* .user-info: gap:7px, color text, nowrap */}
        <div className="text-text flex items-center gap-[7px] whitespace-nowrap">
          {/* ロールバッジ（.user-role-badge: 2px 8px, radius:6px, 800/11px, #fff） */}
          {badgeRoleNames.map((roleName) => (
            <span
              key={roleName}
              className={`inline-flex items-center rounded-[6px] px-[8px] py-[2px] text-[11px] font-extrabold ${ROLE_BADGES[roleName].className}`}
            >
              {ROLE_BADGES[roleName].label}
            </span>
          ))}
          {badgeRoleNames.length > 0 && sep()}

          {/* ターム（任意表示）。設定時のみ出す。 */}
          {profile.term && (
            <>
              <span className="text-muted text-[13.5px] font-semibold">
                {TERM_LABELS[profile.term]}
              </span>
              {sep()}
            </>
          )}

          {/* クラス（例: POSSE①） */}
          <span className="text-muted text-[13.5px] font-semibold">
            {profile.className}
          </span>
          {sep()}
          {/* 期（例: 6.0期生） */}
          <span className="text-muted text-[13.5px] font-semibold">
            {profile.periodLabel}
          </span>
          {sep()}
          {/* .user-name: 700, 15px, text */}
          <span className="text-text text-[15px] font-bold">
            {profile.name}
          </span>
        </div>
      </div>
    </header>
  );
}

export default Header;
