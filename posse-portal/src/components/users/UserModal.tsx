"use client";

// ユーザー管理のモーダル共通枠（元HTML の .modal-overlay / .modal-box / .m-head / .m-body / .m-foot）。
// ロール変更（U8）・退会確認（U9）で使う。幅 480px の小さめモーダルで、共通の Modal（幅 980px）とは別物。
// 閉じる操作: ×ボタン・Esc・背景クリック。表示中のみ描画する（開閉は親が制御）。

import { useEffect, useId, type ReactNode } from "react";

type UserModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  // 下部のボタン群（右寄せ）。
  footer: ReactNode;
};

// 元: .btn（h:42 / px:20 / radius:10 / 14px 700）
const buttonBase =
  "inline-flex h-[42px] cursor-pointer items-center gap-[7px] rounded-[10px] border px-[20px] text-[14px] font-bold whitespace-nowrap";

export const userModalButtonClass = {
  // 元: .btn.primary
  primary: `${buttonBase} bg-brand hover:bg-ocean border-transparent text-white`,
  // 元: .btn.ghost
  ghost: `${buttonBase} border-border text-text hover:bg-mist bg-white`,
  // 元: .btn.danger
  danger: `${buttonBase} text-red border-[#F6C7CC] bg-white hover:bg-[#FFF4F5]`,
};

function UserModal({ title, onClose, children, footer }: UserModalProps) {
  const titleId = useId();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    // 元: .modal-overlay（fixed / inset:0 / rgba(15,25,45,.55) / 中央 / z:200 / p:24）
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-[24px]"
      style={{ background: "rgba(15,25,45,0.55)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* 元: .modal-box（w:480 / max-h:90vh / radius:18 / 水色の影） */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[90vh] w-[480px] max-w-full flex-col overflow-hidden rounded-[18px] bg-white shadow-[0_24px_70px_rgba(191,231,250,0.65)]"
      >
        {/* 元: .m-head（px:24 / pt:20）。.m-title 19px 800 brand-deep */}
        <div className="flex items-center justify-between px-[24px] pt-[20px]">
          <span
            id={titleId}
            className="text-brand-deep text-[19px] font-extrabold"
          >
            {title}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="text-muted cursor-pointer border-0 bg-transparent p-[4px] text-[22px] leading-none"
          >
            ✕
          </button>
        </div>
        {/* 元: .m-body（px:24 / pt:16 / pb:8 / flex-col / gap:14 / overflow:auto） */}
        <div className="flex flex-col gap-[14px] overflow-auto px-[24px] pt-[16px] pb-[8px]">
          {children}
        </div>
        {/* 元: .m-foot（px:24 / pt:14 / pb:22 / 右寄せ / gap:10） */}
        <div className="flex justify-end gap-[10px] px-[24px] pt-[14px] pb-[22px]">
          {footer}
        </div>
      </div>
    </div>
  );
}

export default UserModal;
