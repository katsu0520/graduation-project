"use client";

// 行ごとの操作メニュー（元HTML の .row-btn と .pop）。
// 三点ボタンで「ロール変更」「退会処理」のメニューを開閉し、選んだ操作と対象ユーザー ID を親へ渡す。
//
// メニューは表の枠（overflow:auto）や、カードの backdrop-blur（fixed の基準になってしまう）で
// 切れたりずれたりしないよう、document.body へポータルして position:fixed で表示する。
// 閉じる条件: 外側クリック・Esc・スクロール・リサイズ・同じボタンの再クリック・項目の選択。

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

export type UserRowAction = "role" | "withdraw";

type UserRowMenuProps = {
  userId: string;
  userName: string;
  onSelect: (action: UserRowAction, userId: string) => void;
};

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  className: "size-[16px] flex-none",
};

// 元: .pop button（flex / gap:9 / px:10 / py:9 / radius:8 / 13.5px 600）
const itemClass =
  "hover:bg-mist flex w-full cursor-pointer items-center gap-[9px] rounded-[8px] border-0 bg-transparent px-[10px] py-[9px] text-left text-[13.5px] font-semibold";

function UserRowMenu({ userId, userName, onSelect }: UserRowMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const close = useCallback(() => setIsOpen(false), []);

  // 表示位置: ボタンの右端に揃え、画面外へはみ出さないよう補正する。
  // 下に収まらなければボタンの上側へ出す。描画直後（ペイント前）に直接 DOM へ反映する。
  useLayoutEffect(() => {
    if (!isOpen || !menuRef.current || !buttonRef.current) return;
    const menu = menuRef.current;
    const rect = buttonRef.current.getBoundingClientRect();
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    menu.style.left = `${Math.max(8, Math.min(window.innerWidth - w - 8, rect.right - w))}px`;
    menu.style.top = `${
      rect.bottom + h + 8 > window.innerHeight
        ? rect.top - h - 4
        : rect.bottom + 4
    }px`;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      // ボタン自身のクリックはトグル側で処理する。
      if (
        menuRef.current?.contains(target) ||
        buttonRef.current?.contains(target)
      )
        return;
      close();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [isOpen, close]);

  const handleSelect = (action: UserRowAction) => {
    close();
    onSelect(action, userId);
  };

  return (
    <>
      {/* 元: .row-btn（32px 角 / radius:8 / muted → hover で mist + text） */}
      <button
        ref={buttonRef}
        type="button"
        aria-label={`${userName}の操作`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setIsOpen((v) => !v)}
        className="text-muted hover:bg-mist hover:text-text inline-flex size-[32px] cursor-pointer items-center justify-center rounded-[8px] border-0 bg-transparent"
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className="size-[18px]"
        >
          <circle cx="12" cy="5" r="1.6" />
          <circle cx="12" cy="12" r="1.6" />
          <circle cx="12" cy="19" r="1.6" />
        </svg>
      </button>

      {isOpen &&
        createPortal(
          // 元: .pop（fixed / z:150 / min-w:176 / border / radius:12 / p:6 / shadow）
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            className="border-border fixed z-[150] min-w-[176px] rounded-[12px] border bg-white p-[6px] shadow-[0_10px_30px_rgba(23,59,99,0.16)]"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => handleSelect("role")}
              className={`${itemClass} text-text`}
            >
              <svg
                {...iconProps}
                className={`${iconProps.className} text-muted`}
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="m16 11 2 2 4-4" />
              </svg>
              ロール変更
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => handleSelect("withdraw")}
              className={`${itemClass} text-red`}
            >
              <svg {...iconProps}>
                <path d="M3 6h18" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
              退会処理
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}

export default UserRowMenu;
