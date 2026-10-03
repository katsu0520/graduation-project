// 新デザインのヘッダー。元デザインの .header / .search-box / .header-right / .user-info を
// px・色まで再現。表示ユーザーは現在ユーザー（getCurrentUser、現状ダミー）。

import { getCurrentUser } from "@/lib/repository/userRepository";
import type { BadgeRole } from "@/types/user";

// 元デザインの ROLE_LABEL / badge-* に対応（バッジを出すロールのみ）。
const BADGE_LABEL: Record<BadgeRole, string> = {
  sabari: "サバリ",
  honbu: "本部",
};
// badge-sabari: purple / badge-honbu: ocean
const BADGE_COLOR: Record<BadgeRole, string> = {
  sabari: "bg-purple",
  honbu: "bg-ocean",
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
function sep(key: string) {
  return (
    <span key={key} className="text-border text-[13px]" aria-hidden="true">
      ・
    </span>
  );
}

async function Header() {
  const user = await getCurrentUser();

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
          {user.badgeRoles.map((role) => (
            <span
              key={role}
              className={`inline-flex items-center rounded-[6px] px-[8px] py-[2px] text-[11px] font-extrabold text-white ${BADGE_COLOR[role]}`}
            >
              {BADGE_LABEL[role]}
            </span>
          ))}
          {user.badgeRoles.length > 0 && sep("after-badge")}

          {/* ターム（任意表示）。設定時のみ出す。 */}
          {user.term && (
            <>
              <span className="text-muted text-[13.5px] font-semibold">
                {user.term}
              </span>
              {sep("after-term")}
            </>
          )}

          {/* クラス（例: POSSE①） */}
          <span className="text-muted text-[13.5px] font-semibold">
            {user.className}
          </span>
          {sep("after-class")}
          {/* 期（例: 6.0期生） */}
          <span className="text-muted text-[13.5px] font-semibold">
            {user.periodLabel}
          </span>
          {sep("after-period")}
          {/* .user-name: 700, 15px, text */}
          <span className="text-text text-[15px] font-bold">{user.name}</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
