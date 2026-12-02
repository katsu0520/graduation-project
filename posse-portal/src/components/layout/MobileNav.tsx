"use client";

// SP（lg 未満）専用のナビゲーション一式。
// 元SP見本HTML（index_sp）の .header（ロゴ＋検索/ベル/ハンバーガー）、
// .drawer（右スライドのメニュー）、.tabbar（下部タブ）を Next.js + Tailwind で再現する。
//
// PC（lg 以上）では layout 側で hidden にするため、このコンポーネントは SP 表示専用。
// 既存の Sidebar（PC）とナビ項目を揃えるが、SP 特有の開閉状態を持つため独立実装とする。
//
// プロフィール（氏名・ロール・ターム等）はサーバーで取得して props で受け取る（Header と同じデータ源）。

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { GROUP_CATEGORY_COLOR } from "@/lib/constants";
import type { HeaderProfile } from "@/types/profile";
import type { GroupListItem } from "@/types/group";
import { logoutAction } from "@/app/logoutAction";

const ROLE_BADGES: Record<string, { label: string; className: string }> = {
  本部: { label: "本部", className: "bg-brand-deep text-white" },
  サバリ: {
    label: "サバリ",
    className: "border border-brand-deep text-brand-deep",
  },
};

const TERM_LABELS: Record<"necchu" | "kessoku", string> = {
  necchu: "熱中ターム",
  kessoku: "結束ターム",
};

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

type IconKey =
  | "search"
  | "bell"
  | "menu"
  | "close"
  | "home"
  | "check"
  | "folder"
  | "pen"
  | "users"
  | "logout";

function NavIcon({ name, className }: { name: IconKey; className?: string }) {
  const paths: Record<IconKey, React.ReactNode> = {
    search: (
      <>
        <path d="m21 21-4.34-4.34" />
        <circle cx="11" cy="11" r="8" />
      </>
    ),
    bell: (
      <>
        <path d="M10.268 21a2 2 0 0 0 3.464 0" />
        <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
      </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h16" strokeWidth={2.2} />,
    close: <path d="M6 6l12 12M18 6 6 18" strokeWidth={2.2} />,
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
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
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
    <svg {...iconBaseProps} className={className} aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

type MobileNavProps = {
  profile: HeaderProfile;
  groups: GroupListItem[];
  isHonbu: boolean;
  canCreateNotice: boolean;
};

function MobileNav({
  profile,
  groups,
  isHonbu,
  canCreateNotice,
}: MobileNavProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  // 「ホーム」サブメニューの開閉（元SP見本は既定で開く）。
  const [homeSubOpen, setHomeSubOpen] = useState(true);

  // ドロワー表示中は背面スクロールをロックする（元SP見本 body.lock）。
  useEffect(() => {
    if (menuOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [menuOpen]);

  const badgeRoleNames = profile.roleNames.filter((name) => ROLE_BADGES[name]);

  const isActive = (href: string) => href !== "#" && pathname === href;

  return (
    <>
      {/* ===== SP ヘッダー（sticky top）===== */}
      <header className="border-border sticky top-0 z-50 flex h-[52px] items-center justify-between border-b bg-white pr-[4px] pl-[14px]">
        <Link
          href="/"
          aria-label="POSSE PORT ホーム"
          className="flex items-center gap-[8px]"
        >
          {/* SPヘッダー（上部バー）のロゴは logo.png を使用。 */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="POSSE PORT ロゴ"
            className="block h-[38px] w-auto shrink-0 object-contain"
          />
        </Link>

        <div className="flex items-center">
          <Link
            href="/notices"
            aria-label="お知らせ"
            className="text-brand-deep active:bg-mist relative flex size-[44px] items-center justify-center rounded-[12px]"
          >
            <NavIcon name="bell" className="size-[22px]" />
          </Link>
          <button
            type="button"
            aria-label="メニューを開く"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
            className="text-brand-deep active:bg-mist flex size-[44px] items-center justify-center rounded-[12px]"
          >
            <NavIcon name="menu" className="size-[22px]" />
          </button>
        </div>
      </header>

      {/* ===== ドロワー（右スライド）＋ スクリム ===== */}
      {/* スクリム */}
      <div
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-90 bg-[rgba(15,25,45,0.5)] transition-opacity duration-200 ${
          menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      {/* ドロワー本体 */}
      <aside
        aria-hidden={!menuOpen}
        className={`fixed inset-y-0 right-0 z-100 flex w-[min(84vw,320px)] flex-col bg-white shadow-[-8px_0_40px_rgba(23,59,99,0.18)] transition-transform duration-300 ${
          menuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* ドロワー上部（ロゴ＋閉じる） */}
        <div className="flex h-[56px] shrink-0 items-center justify-between pr-[4px] pl-[16px]">
          <div className="flex items-center gap-[8px]">
            {/* SPサイドバー（ドロワー）のロゴは logo-2.png + POSSE PORT テキスト。 */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-2.png"
              alt="POSSE PORT ロゴ"
              className="block h-[28px] w-auto shrink-0 object-contain"
            />
            <span className="text-brand-deep text-[16px] font-extrabold tracking-[0.5px]">
              POSSE PORT
            </span>
          </div>
          <button
            type="button"
            aria-label="メニューを閉じる"
            onClick={() => setMenuOpen(false)}
            className="text-brand-deep active:bg-mist flex size-[44px] items-center justify-center rounded-[12px]"
          >
            <NavIcon name="close" className="size-[22px]" />
          </button>
        </div>

        {/* プロフィール（氏名・ロール・ターム等） */}
        <div className="bg-mist mx-[16px] mt-[4px] mb-[8px] flex flex-col gap-[6px] rounded-[14px] px-[14px] py-[12px]">
          <div className="text-brand-deep text-[16px] font-extrabold">
            {profile.name}
          </div>
          {badgeRoleNames.length > 0 && (
            <div className="flex gap-[6px]">
              {badgeRoleNames.map((name) => (
                <span
                  key={name}
                  className={`inline-flex items-center rounded-[5px] px-[7px] py-[1px] text-[11px] font-extrabold ${ROLE_BADGES[name].className}`}
                >
                  {ROLE_BADGES[name].label}
                </span>
              ))}
            </div>
          )}
          <div className="text-muted text-[13px] font-semibold">
            {[
              profile.term ? TERM_LABELS[profile.term] : null,
              profile.className,
              profile.periodLabel,
            ]
              .filter(Boolean)
              .join("・")}
          </div>
        </div>

        {/* ナビ本体 */}
        <nav className="flex-1 overflow-y-auto px-[10px] pt-[4px] pb-[12px]">
          {/* ホーム: ラベルは "/" へ遷移、右端の矢印だけがサブメニュー開閉（PC サイドバーと同挙動）。 */}
          <div
            className={`flex w-full items-center gap-[12px] rounded-[12px] px-[12px] text-[15px] font-bold ${
              isActive("/") ? "bg-sky text-brand" : "text-text hover:bg-mist"
            }`}
          >
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[48px] min-w-0 flex-1 items-center gap-[12px]"
            >
              <NavIcon
                name="home"
                className="text-muted size-[22px] shrink-0"
              />
              <span className="flex-1 text-left">ホーム</span>
            </Link>
            <button
              type="button"
              aria-label="ホームの子メニューを開閉"
              aria-expanded={homeSubOpen}
              onClick={() => setHomeSubOpen((v) => !v)}
              className="flex size-[32px] shrink-0 items-center justify-center"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`size-[18px] transition-transform duration-200 ${
                  homeSubOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          </div>
          {homeSubOpen && (
            <div className="pl-[22px]">
              <Link
                href="/todo"
                onClick={() => setMenuOpen(false)}
                aria-current={isActive("/todo") ? "page" : undefined}
                className={`flex min-h-[44px] items-center gap-[12px] rounded-[12px] px-[12px] text-[14px] font-semibold ${
                  isActive("/todo")
                    ? "bg-sky text-brand"
                    : "text-text hover:bg-mist active:bg-mist"
                }`}
              >
                <NavIcon
                  name="check"
                  className="text-muted size-[20px] shrink-0"
                />
                やること一覧
              </Link>
              <Link
                href="/notices"
                onClick={() => setMenuOpen(false)}
                aria-current={isActive("/notices") ? "page" : undefined}
                className={`flex min-h-[44px] items-center gap-[12px] rounded-[12px] px-[12px] text-[14px] font-semibold ${
                  isActive("/notices")
                    ? "bg-sky text-brand"
                    : "text-text hover:bg-mist active:bg-mist"
                }`}
              >
                <NavIcon
                  name="bell"
                  className="text-muted size-[20px] shrink-0"
                />
                お知らせ一覧
              </Link>
            </div>
          )}

          <Link
            href="/group"
            onClick={() => setMenuOpen(false)}
            className={`flex min-h-[48px] items-center gap-[12px] rounded-[12px] px-[12px] text-[15px] font-bold ${
              isActive("/group")
                ? "bg-sky text-brand"
                : "text-text hover:bg-mist active:bg-mist"
            }`}
          >
            <NavIcon
              name="folder"
              className="text-muted size-[22px] shrink-0"
            />
            グループ
          </Link>
          {canCreateNotice && (
            <Link
              href="/outbox"
              onClick={() => setMenuOpen(false)}
              className={`flex min-h-[48px] items-center gap-[12px] rounded-[12px] px-[12px] text-[15px] font-bold ${
                isActive("/outbox")
                  ? "bg-sky text-brand"
                  : "text-text hover:bg-mist active:bg-mist"
              }`}
            >
              <NavIcon name="pen" className="text-muted size-[22px] shrink-0" />
              お知らせ作成
            </Link>
          )}
          {isHonbu && (
            <Link
              href="/users"
              onClick={() => setMenuOpen(false)}
              className="text-text hover:bg-mist active:bg-mist flex min-h-[48px] items-center gap-[12px] rounded-[12px] px-[12px] text-[15px] font-bold"
            >
              <NavIcon
                name="users"
                className="text-muted size-[22px] shrink-0"
              />
              ユーザー管理
            </Link>
          )}
          <form action={logoutAction}>
            <button
              type="submit"
              onClick={() => setMenuOpen(false)}
              className="text-text hover:bg-mist active:bg-mist flex min-h-[48px] items-center gap-[12px] rounded-[12px] px-[12px] text-[15px] font-bold"
            >
              <NavIcon
                name="logout"
                className="text-muted size-[22px] shrink-0"
              />
              ログアウト
            </button>
          </form>
          {/* 所属グループ（Sidebar と同じ一覧） */}
          {groups.length > 0 && (
            <div className="border-border mt-[8px] border-t pt-[8px]">
              <p className="text-muted px-[12px] pb-[4px] text-[12px] font-bold">
                参加グループ
              </p>
              {groups.map((group) => (
                <Link
                  key={group.id}
                  href={`/group/${group.id}`}
                  onClick={() => setMenuOpen(false)}
                  aria-current={
                    isActive(`/group/${group.id}`) ? "page" : undefined
                  }
                  className={`flex min-h-[44px] items-center gap-[10px] rounded-[12px] px-[12px] text-[14px] font-medium ${
                    isActive(`/group/${group.id}`)
                      ? "bg-sky text-brand"
                      : "text-text hover:bg-mist active:bg-mist"
                  }`}
                >
                  <span
                    className="size-[18px] shrink-0 rounded-full"
                    style={{
                      background:
                        GROUP_CATEGORY_COLOR[group.category].background,
                    }}
                  />
                  <span className="flex-1 truncate">{group.hashtag}</span>
                </Link>
              ))}
            </div>
          )}
        </nav>

        <div className="border-border text-muted border-t px-[16px] py-[12px] text-[12px]">
          <b className="text-brand-deep mb-[2px] block text-[13px]">
            Find your next experience.
          </b>
          © 2025 POSSE. All rights reserved.
        </div>
      </aside>

      {/* ===== 下部タブバー ===== */}
      <nav
        aria-label="メインメニュー"
        className="border-border fixed inset-x-0 bottom-0 z-60 flex justify-around border-t bg-white/95 px-[8px] py-[2px] shadow-[0_-4px_18px_rgba(120,170,210,0.14)] backdrop-blur"
      >
        <TabLink href="/" label="ホーム" icon="home" active={isActive("/")} />
        <TabLink
          href="/group"
          label="グループ一覧"
          icon="folder"
          active={isActive("/group")}
        />
        {canCreateNotice && (
          <TabLink
            href="/outbox"
            label="お知らせ作成"
            icon="pen"
            active={isActive("/outbox")}
          />
        )}
      </nav>
    </>
  );
}

function TabLink({
  href,
  label,
  icon,
  active,
}: {
  href: string;
  label: string;
  icon: IconKey;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex min-h-[49px] max-w-[200px] flex-1 flex-col items-center justify-center gap-[1px] text-[10px] font-bold ${
        active ? "text-brand" : "text-muted"
      }`}
    >
      <span
        className={`flex rounded-[10px] px-[16px] py-[2px] ${active ? "bg-sky" : ""}`}
      >
        <NavIcon name={icon} className="size-[24px]" />
      </span>
      {label}
    </Link>
  );
}

export default MobileNav;
