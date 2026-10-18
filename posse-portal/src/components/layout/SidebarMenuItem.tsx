"use client";

// 単一メニュー項目。フラットなリンク、または子メニューを持つ展開式項目。
// アクティブ判定は usePathname（href 設定後）＋ config の active フラグ（href 未設定時の手動指定）。
// サブメニュー開閉は useState。
// 元デザインの .menu-item / .menu-link / .toggle-arrow / .submenu を px・色まで再現。

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SidebarIcon } from "./SidebarIcons";
import type { SidebarNavItem } from "./sidebarNav.config";

// 開閉トグルの三角（元: .toggle-arrow svg、polygon を currentColor で塗る）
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
      // font-size:inherit, 1em 四方 + padding:4px(content-box)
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

  // 現在地の判定は usePathname の一致で行う（href が実パスのときのみ点灯）。
  // href 未設定("#") のページ未作成項目は決して点灯しない。
  const isActive = item.href !== "#" && pathname === item.href;

  // .menu-item の共通クラス（gap:10px, padding:9px 10px, radius:10px, 600/15px）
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

  // 子メニューを持つ展開式項目（.menu-group）
  const submenuId = `submenu-${item.key}`;
  // active 時はアイコンも brand 色（.menu-item.active .toggle-arrow 等の挙動に合わせる）
  const toggleColor = isActive ? "text-brand" : "";
  return (
    <div className="flex flex-col">
      <div className={`${itemBase} ${itemState}`}>
        {/* .menu-link: アイコン + ラベル。クリックで本体ページへ */}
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
            // サブ項目も現在地（usePathname 一致）で水色にする。未設定("#")は点灯しない。
            const subActive = sub.href !== "#" && pathname === sub.href;
            return (
              <Link
                key={sub.label}
                href={sub.href}
                // .submenu a: gap:8px, padding:6px 8px, radius:8px, 500/14px。
                // 通常は muted / hover で mist 背景＋brand 文字。現在地なら sky 背景＋brand 文字。
                className={`flex items-center gap-[8px] rounded-[8px] px-[8px] py-[6px] text-[14px] font-medium ${
                  subActive
                    ? "bg-sky text-brand"
                    : "text-muted hover:bg-mist hover:text-brand"
                }`}
              >
                {sub.icon && (
                  <SidebarIcon
                    name={sub.icon}
                    className="size-[18px] shrink-0 opacity-75"
                  />
                )}
                {/* グループの丸カラーアイコン（元: .icon-slot.s-18.round + g.color） */}
                {sub.colorDot && (
                  <span
                    className="size-[18px] shrink-0 rounded-full"
                    style={{ background: sub.colorDot }}
                  />
                )}
                <span className="flex-1">{sub.label}</span>
                {/* .nav-dot: 6px 円 red（元: margin-left:4px） */}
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

export default SidebarMenuItem;
