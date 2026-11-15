"use client";

// グループ作成・フォルダ管理ページのダイアログ（元HTML #done-modal / #ask-modal）。
// 共通の Modal とは元HTMLの見た目（幅520px・見出しの色・閉じるボタン無し）が違うため、このページ用に用意する。
//
// 元HTML:
//   .modal-overlay { fixed / inset:0 / bg:rgba(15,25,45,.55) / flex / center / z-index:200 / padding:40px }
//   .done-box      { bg:#fff / radius:18px / w:520px / max-w:100% / padding:32px / flex-col / gap:16px /
//                    shadow:0 24px 70px rgba(191,231,250,.65) }
//   .done-box h2   { 21px / 800 / #173B63 / flex / items-center / gap:10px }  svg { 26px / #36A878 }
//   .form-actions  { flex / justify-end / gap:12px / wrap }

import { useEffect, useId, type ReactNode } from "react";

type GroupCreateDialogProps = {
  open: boolean;
  title: string;
  // 見出しの前に出すアイコン（作成完了のチェックなど）。
  icon?: ReactNode;
  children?: ReactNode;
  // 下部のボタン。
  actions: ReactNode;
  // 背景クリック・Esc で閉じる。未指定なら閉じない（作成完了は選択肢から選ばせる）。
  onClose?: () => void;
};

function GroupCreateDialog({
  open,
  title,
  icon,
  children,
  actions,
  onClose,
}: GroupCreateDialogProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open || !onClose) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-[rgba(15,25,45,0.55)] p-[40px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex w-[520px] max-w-full flex-col gap-[16px] rounded-[18px] bg-[#FFFFFF] p-[32px] shadow-[0_24px_70px_rgba(191,231,250,0.65)]"
      >
        <h2
          id={titleId}
          className="flex items-center gap-[10px] text-[21px] leading-[normal] font-extrabold text-[#173B63]"
        >
          {icon}
          {title}
        </h2>
        {children}
        <div className="flex flex-wrap justify-end gap-[12px]">{actions}</div>
      </div>
    </div>
  );
}

export default GroupCreateDialog;
