"use client";

// 新デザインのサイドバー本体（1ファイル完結）。
// 元デザインの .sidebar / .sidebar-scroll / .nav-menu / .logo / .submenu / .sidebar-footer を
// px・色まで再現する。アイコン・ロゴ・フッター・メニュー項目・ナビ定義をすべてこのファイルに集約。
// グループ一覧はダミーデータを div に直書きしている（バックエンド接続時はここを差し替える）。

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

/* ========================================================================
 * アイコン（元デザインの lucide SVG をそのまま再現。stroke=currentColor）
 * ====================================================================== */

type SidebarIconKey = "home" | "check" | "bell" | "folder" | "pen" | "users";

const iconBaseProps = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function SidebarIcon({
  name,
  className,
}: {
  name: SidebarIconKey;
  className?: string;
}) {
  const paths: Record<SidebarIconKey, React.ReactNode> = {
    home: (
      <>
        <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
        <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      </>
    ),
    check: (
      <>
        <path d="M21.801 10A10 10 0 1 1 17 3.335" />
        <path d="m9 11 3 3L22 4" />
      </>
    ),
    bell: (
      <>
        <path d="M10.268 21a2 2 0 0 0 3.464 0" />
        <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
      </>
    ),
    folder: (
      <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
    ),
    pen: (
      <>
        <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" />
      </>
    ),
    users: (
      <>
        <path d="M17 21v-1a2 2 0 00-2-2H9a2 2 0 00-2 2v1" />
        <path d="M19 10h1a2 2 0 012 2v1" />
        <path d="M5 10H4a2 2 0 00-2 2v1" />
        <circle cx="12" cy="11" r="3" />
        <circle cx="18" cy="4" r="2" />
        <circle cx="6" cy="4" r="2" />
      </>
    ),
  };

  return (
    <svg {...iconBaseProps} className={className} aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

/* ========================================================================
 * ナビ定義（元: sidebarNav.config.ts）。href はページ未作成のため "#"。
 * ====================================================================== */

type SidebarSubItem = {
  label: string;
  href: string;
  icon?: SidebarIconKey;
  colorDot?: string;
  dot?: boolean;
};

type SidebarNavItem = {
  key: string;
  label: string;
  href: string;
  icon: SidebarIconKey;
  subItems?: SidebarSubItem[];
  defaultOpen?: boolean;
  active?: boolean;
};

// グループ一覧（ダミー）を div に直書き。
// 現在ユーザー（6期生 鈴木 悠真）が所属し、非表示(1,2)でもアーカイブでもないグループ。
// 丸アイコンはデザイン装飾用の水色 (--sky-blue) #BFE7FA を使う。
const GROUP_DOT_COLOR = "#BFE7FA";
const myGroupItems: SidebarSubItem[] = [
  { label: "横もく", href: "#", colorDot: GROUP_DOT_COLOR },
  { label: "POSSE①", href: "#", colorDot: GROUP_DOT_COLOR },
  { label: "MU①2026", href: "#", colorDot: GROUP_DOT_COLOR },
  { label: "夏ハ2026全体", href: "#", colorDot: GROUP_DOT_COLOR },
  { label: "夏ハ2026①", href: "#", colorDot: GROUP_DOT_COLOR },
];

const sidebarNav: SidebarNavItem[] = [
  {
    key: "home",
    label: "ホーム",
    href: "#",
    icon: "home",
    defaultOpen: true,
    active: true,
    subItems: [
      { label: "やること一覧", href: "#", icon: "check", dot: true },
      { label: "お知らせ一覧", href: "#", icon: "bell" },
    ],
  },
  {
    key: "group",
    label: "グループ",
    href: "#",
    icon: "folder",
    subItems: myGroupItems,
  },
  {
    key: "outbox",
    label: "情報発信",
    href: "#",
    icon: "pen",
  },
  {
    key: "users",
    label: "ユーザー管理",
    href: "#",
    icon: "users",
  },
];

/* ========================================================================
 * ロゴ（元: SidebarLogo.tsx）
 * ====================================================================== */

function SidebarLogo() {
  return (
    <div className="flex items-center gap-[8px] px-[6px] pt-0 pb-[22px]">
      {/* .logo-icon: 30px 円 conic-gradient + 内側の白いリング */}
      <div
        className="size-[30px] shrink-0 rounded-full"
        style={{
          background:
            "conic-gradient(from 210deg, #8DDBEA, #1683D8 55%, #173B63 100%)",
          boxShadow: "inset 0 0 0 2px rgba(255,255,255,.5)",
        }}
      />
      {/* .logo-text: line-height:1 の2段組 */}
      <div className="flex flex-col leading-none">
        <span className="text-brand-deep text-[17px] font-extrabold tracking-[0.5px]">
          POSSE
        </span>
        <span className="text-brand text-[10px] font-semibold tracking-[3px]">
          PORT
        </span>
      </div>
    </div>
  );
}

/* ========================================================================
 * メニュー項目（元: SidebarMenuItem.tsx / ToggleArrow）
 * ====================================================================== */

function ToggleArrow({
  expanded,
  onClick,
  label,
  controls,
}: {
  expanded: boolean;
  onClick: () => void;
  label: string;
  controls: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onClick}
      className="text-muted box-content flex size-[1em] shrink-0 items-center justify-center rounded-[6px] p-[4px] hover:bg-[rgba(22,131,216,0.10)]"
    >
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className={`size-full fill-current transition-transform duration-150 ${
          expanded ? "rotate-90" : ""
        }`}
      >
        <polygon points="3,2 14,8 3,14" />
      </svg>
    </button>
  );
}

function SidebarMenuItem({ item }: { item: SidebarNavItem }) {
  const pathname = usePathname();
  const hasSub = item.subItems !== undefined;
  const [open, setOpen] = useState(item.defaultOpen ?? false);

  // href が実パスなら usePathname 一致で判定、未設定(#)の間は config の active を使う。
  const isActive =
    (item.href !== "#" && pathname === item.href) || item.active === true;

  const itemBase =
    "flex items-center gap-[10px] rounded-[10px] px-[10px] py-[9px] text-[15px] font-semibold transition-colors duration-150";
  const itemState = isActive ? "bg-sky text-brand" : "text-text hover:bg-mist";

  // 子メニューを持たないフラットなリンク
  if (!hasSub) {
    return (
      <Link href={item.href} className={`${itemBase} ${itemState}`}>
        <SidebarIcon name={item.icon} className="size-[22px] opacity-75" />
        <span className="flex-1 whitespace-nowrap">{item.label}</span>
      </Link>
    );
  }

  // 子メニューを持つ展開式項目
  const submenuId = `submenu-${item.key}`;
  const toggleColor = isActive ? "text-brand" : "";
  return (
    <div className="flex flex-col">
      <div className={`${itemBase} ${itemState}`}>
        <Link
          href={item.href}
          className="flex min-w-0 flex-1 items-center gap-[10px]"
        >
          <SidebarIcon name={item.icon} className="size-[22px] opacity-75" />
          <span className="flex-1 whitespace-nowrap">{item.label}</span>
        </Link>
        <div className={toggleColor}>
          <ToggleArrow
            expanded={open}
            onClick={() => setOpen((v) => !v)}
            label={`${item.label}の子メニューを開閉`}
            controls={submenuId}
          />
        </div>
      </div>

      {/* .submenu: gap:2px, margin:2px 0 6px 20px, padding-left:12px, border-left:2px solid sky */}
      {open && (
        <div
          id={submenuId}
          className="border-sky mt-[2px] mr-0 mb-[6px] ml-[20px] flex flex-col gap-[2px] border-l-2 pl-[12px]"
        >
          {item.subItems!.map((sub) => (
            <Link
              key={sub.label}
              href={sub.href}
              className="text-muted hover:bg-mist hover:text-brand flex items-center gap-[8px] rounded-[8px] px-[8px] py-[6px] text-[14px] font-medium"
            >
              {sub.icon && (
                <SidebarIcon
                  name={sub.icon}
                  className="size-[18px] shrink-0 opacity-75"
                />
              )}
              {/* グループの丸カラーアイコン */}
              {sub.colorDot && (
                <span
                  className="size-[18px] shrink-0 rounded-full"
                  style={{ background: sub.colorDot }}
                />
              )}
              <span className="flex-1">{sub.label}</span>
              {/* .nav-dot: 6px 円 red */}
              {sub.dot && (
                <span className="bg-red ml-[4px] size-[6px] shrink-0 rounded-full" />
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

/* ========================================================================
 * フッター（元: SidebarFooter.tsx）
 * ====================================================================== */

function SidebarFooter() {
  return (
    <div className="px-[8px] pt-[10px] pb-[4px]">
      {/* .sidebar-tagline */}
      <div
        className="text-brand text-[20px] leading-[1.2] opacity-85"
        style={{ fontFamily: "'Brush Script MT','Segoe Script', cursive" }}
      >
        Find your
        <br />
        next experience.
      </div>
      {/* .sidebar-copyright */}
      <div className="text-muted mt-[14px] text-[11px]">
        <span className="text-brand-deep mb-[2px] block font-extrabold tracking-[1px]">
          POSSE PORT
        </span>
        © 2025 POSSE. All rights reserved.
      </div>
    </div>
  );
}

/* ========================================================================
 * サイドバー本体
 * ====================================================================== */

function Sidebar() {
  return (
    // .sidebar: w:250px, bg:#fff, border-right:1px, flex-col, justify-between,
    //           padding:22px 14px, shrink-0, h:100vh, sticky top:0
    <aside className="border-border sticky top-0 flex h-screen w-[250px] shrink-0 flex-col justify-between border-r bg-white px-[14px] py-[22px]">
      {/* .sidebar-scroll */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <SidebarLogo />
        {/* .nav-menu */}
        <nav className="flex flex-col gap-[3px]">
          {sidebarNav.map((item) => (
            <SidebarMenuItem key={item.key} item={item} />
          ))}
        </nav>
      </div>
      <SidebarFooter />
    </aside>
  );
}

export default Sidebar;
