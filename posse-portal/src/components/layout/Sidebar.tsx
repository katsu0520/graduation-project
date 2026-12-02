"use client";

// 新デザインのサイドバー本体（1ファイル完結）。
// 元デザインの .sidebar / .sidebar-scroll / .nav-menu / .logo / .submenu / .sidebar-footer を
// px・色まで再現する。アイコン・ロゴ・フッター・メニュー項目・ナビ定義をすべてこのファイルに集約。

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { GROUP_CATEGORY_COLOR } from "@/lib/constants";
import type { GroupListItem } from "@/types/group";
import { logoutAction } from "@/app/logoutAction";

/* ========================================================================
 * アイコン（元デザインの lucide SVG をそのまま再現。stroke=currentColor）
 * ====================================================================== */

type SidebarIconKey =
  | "home"
  | "check"
  | "bell"
  | "folder"
  | "folderPlus"
  | "pen"
  | "users"
  | "logout";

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
  strokeWidth,
}: {
  name: SidebarIconKey;
  className?: string;
  strokeWidth?: number;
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
    folderPlus: (
      <>
        <path d="M12 10v6" />
        <path d="M9 13h6" />
        <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
      </>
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
    logout: (
      <>
        <path d="m16 17 5-5-5-5" />
        <path d="M21 12H9" />
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      </>
    ),
  };

  return (
    <svg
      {...iconBaseProps}
      strokeWidth={strokeWidth ?? iconBaseProps.strokeWidth}
      className={className}
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

/* ========================================================================
 * ナビ定義（元: sidebarNav.config.ts）。
 * ====================================================================== */

type SidebarSubItem = {
  label: string;
  href: string;
  icon?: SidebarIconKey;
  colorDot?: string;
  dot?: boolean;
  // 管理用リンク（元: .submenu a.sub-admin）。下線で区切り、ブランド色で表示する。
  admin?: boolean;
};

type SidebarNavItem = {
  key: string;
  label: string;
  href: string;
  icon: SidebarIconKey;
  subItems?: SidebarSubItem[];
  defaultOpen?: boolean;
};

function createSidebarNav(
  groups: GroupListItem[],
  isHonbu: boolean,
  canCreateNotice: boolean,
): SidebarNavItem[] {
  const myGroupItems: SidebarSubItem[] = groups.map((group) => ({
    label: group.hashtag,
    href: `/group/${group.id}`,
    colorDot: GROUP_CATEGORY_COLOR[group.category].background,
  }));
  // 本部生だけ、グループ一覧の先頭に「作成・フォルダ管理」を表示する（元HTML adminLink）。
  const groupSubItems: SidebarSubItem[] = isHonbu
    ? [
        {
          label: "作成・フォルダ管理",
          href: "/group/create",
          icon: "folderPlus",
          admin: true,
        },
        ...myGroupItems,
      ]
    : myGroupItems;

  const nav: SidebarNavItem[] = [
    {
      key: "home",
      label: "ホーム",
      href: "/",
      icon: "home",
      defaultOpen: true,
      subItems: [
        { label: "やること一覧", href: "/todo", icon: "check" },
        { label: "お知らせ一覧", href: "/notices", icon: "bell" },
      ],
    },
    {
      key: "group",
      label: "グループ",
      href: "/group",
      icon: "folder",
      subItems: groupSubItems,
    },
  ];
  if (canCreateNotice) {
    nav.push({
      key: "outbox",
      label: "お知らせ作成",
      href: "/outbox",
      icon: "pen",
    });
  }
  if (isHonbu) {
    nav.push({
      key: "users",
      label: "ユーザー管理",
      href: "/users",
      icon: "users",
    });
  }

  return nav;
}

/* ========================================================================
 * ロゴ（元: SidebarLogo.tsx）
 * ====================================================================== */

function SidebarLogo() {
  return (
    <div className="px-[28px] pb-[5px]">
      {/* サービスロゴ（public/logo.png）。周囲に余白を取り、やや小さめに表示。 */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt="POSSE PORT ロゴ"
        className="mx-auto block h-auto w-full object-contain"
      />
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

  // パスのアクティブ判定。
  //   ルート "/" は完全一致のみ（前方一致だと全ページが該当してしまうため）。
  //   それ以外は前方一致（例: "/group" は "/group" と "/group/123" の両方で true）。
  //   "#"（リンク未設定）は常に非アクティブ。
  const matchPath = (href: string) => {
    if (href === "#") return false;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // 自身（親）のパス一致。親の水色ハイライトはこれだけで判定する。
  //   サブ項目（やること一覧/お知らせ一覧など）に居るときは、親ではなく
  //   該当サブ項目側を水色にするため、親はハイライトしない。
  const selfActive = matchPath(item.href);
  // サブ項目のいずれかが現在ページか（親メニューの自動展開に使う）。
  const activeSubHref = item.subItems?.find((sub) => matchPath(sub.href))?.href;
  const isActive = selfActive;

  // サブ項目が現在ページのときは親メニューを開いた状態にする（defaultOpen も尊重）。
  const [open, setOpen] = useState(
    (item.defaultOpen ?? false) || activeSubHref !== undefined,
  );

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
          {item.subItems!.map((sub) => {
            const subActive = matchPath(sub.href);
            return (
              <Link
                key={sub.href}
                href={sub.href}
                aria-current={subActive ? "page" : undefined}
                // 元: .submenu a { flex / items-center / gap:8px / padding:6px 8px / radius:8px / 14px / 500 / #718096 }
                //     .submenu a.sub-admin { margin-bottom:6px / padding-bottom:10px / border-bottom:1px solid #E3EDF4 /
                //                            radius:10px 10px 0 0 / 700 / #1683D8 }
                //     :hover { bg:#EAF5FB / #1683D8 }  .active { bg:#E3F3FD / #1683D8 / 700 }
                className={`flex items-center gap-[8px] px-[8px] text-[14px] ${
                  sub.admin
                    ? "mb-[6px] rounded-t-[10px] rounded-b-none border-b border-solid border-[#E3EDF4] pt-[6px] pb-[10px] font-bold"
                    : "rounded-[8px] py-[6px] font-medium"
                } ${
                  subActive
                    ? sub.admin
                      ? "bg-[#E3F3FD] text-[#1683D8]"
                      : "bg-sky text-brand"
                    : sub.admin
                      ? "text-[#1683D8] hover:bg-[#EAF5FB]"
                      : "text-muted hover:bg-mist hover:text-brand"
                }`}
              >
                {sub.icon && (
                  <SidebarIcon
                    name={sub.icon}
                    // 元: .sub-admin の svg は width/height 18・stroke-width 2.2・透過なし。
                    strokeWidth={sub.admin ? 2.2 : undefined}
                    className={
                      sub.admin
                        ? "size-[18px] shrink-0"
                        : "size-[18px] shrink-0 opacity-75"
                    }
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
            );
          })}
        </div>
      )}
    </div>
  );
}
// ログアウトボタンの実装
function SidebarLogoutButton() {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className="text-text hover:bg-mist flex w-full items-center gap-[10px] rounded-[10px] px-[10px] py-[9px] text-[15px] font-semibold transition-colors duration-150"
      >
        <SidebarIcon name="logout" className="size-[22px] opacity-75" />
        <span className="flex-1 text-left whitespace-nowrap">ログアウト</span>
      </button>
    </form>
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

type SidebarProps = {
  groups: GroupListItem[];
  isHonbu: boolean;
  canCreateNotice: boolean;
};

function Sidebar({ groups, isHonbu, canCreateNotice }: SidebarProps) {
  const sidebarNav = createSidebarNav(groups, isHonbu, canCreateNotice);
  return (
    // .sidebar: w:250px, bg:#fff, border-right:1px, flex-col, justify-between,
    //           padding:22px 14px, shrink-0, h:100vh, sticky top:0
    <aside className="border-border sticky top-0 flex h-screen w-[250px] shrink-0 flex-col justify-between border-r bg-white px-[14px] pb-[11px]">
      {/* .sidebar-scroll */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <SidebarLogo />
        {/* .nav-menu */}
        <nav className="flex flex-col gap-[3px]">
          {sidebarNav.map((item) => (
            <SidebarMenuItem key={item.key} item={item} />
          ))}
          <SidebarLogoutButton />
        </nav>
      </div>
      <SidebarFooter />
    </aside>
  );
}

export default Sidebar;
