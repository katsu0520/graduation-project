"use client";

// 確認・案内モーダル（元HTML の #ask-modal / .done-box / askConfirm）。
//   ・title: 見出し
//   ・rows : 任意の定義リスト（dt/dd。発信内容の確認に使う）
//   ・message: 補足メッセージ
//   ・info === true のときは「わかりました」1ボタンのみ（案内）。
//   ・それ以外は「cancel」ボタン + 「ok」ボタン（danger で赤）。
//
// 開閉は open（親の state）で制御。Escape または overlay クリックで閉じる（元HTML askClose）。

import { useEffect } from "react";

// 確認ダイアログの内容（元HTML askConfirm の引数）。
export type ConfirmOptions = {
  title: string;
  message?: string;
  rows?: [string, string][];
  ok?: string;
  cancel?: string;
  danger?: boolean;
  info?: boolean;
};

type OutboxConfirmModalProps = {
  open: boolean;
  options: ConfirmOptions | null;
  // 「OK」押下（info のときは「わかりました」で close と同義）。
  onConfirm: () => void;
  // 閉じる（cancel / overlay / Escape）。
  onClose: () => void;
};

function OutboxConfirmModal({
  open,
  options,
  onConfirm,
  onClose,
}: OutboxConfirmModalProps) {
  // Escape で閉じる（元HTML keydown ハンドラ）。
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !options) return null;

  return (
    // 元: .modal-overlay（fixed / inset0 / 半透明 / 中央寄せ / z-200 / padding40）
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-10"
      style={{ background: "rgba(15,25,45,0.55)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* 元: .done-box（白 / radius18 / 幅520 / padding32 / 縦flex gap16） */}
      <div
        role="dialog"
        aria-modal="true"
        className="flex w-[520px] max-w-full flex-col gap-[16px] rounded-[18px] bg-white p-[32px] shadow-[0_24px_70px_rgba(191,231,250,0.65)]"
      >
        {/* 見出し（元: .done-box h2） */}
        <h2 className="text-brand-deep flex items-center gap-[10px] text-[21px] font-extrabold">
          {options.title}
        </h2>

        {/* 定義リスト（元: .done-dl。96px / 1fr の2列） */}
        {options.rows && options.rows.length > 0 && (
          <dl className="grid grid-cols-[96px_1fr] gap-x-[12px] gap-y-[8px] text-[14px]">
            {options.rows.map(([dt, dd], i) => (
              <div key={i} className="contents">
                <dt className="text-muted font-bold">{dt}</dt>
                <dd className="text-text font-semibold break-words">{dd}</dd>
              </div>
            ))}
          </dl>
        )}

        {/* 補足メッセージ（元: #ask-msg。white-space:pre-line） */}
        {options.message && (
          <p className="text-body-text text-[14.5px] leading-[1.8] whitespace-pre-line">
            {options.message}
          </p>
        )}

        {/* アクション（元: #ask-actions） */}
        <div className="flex flex-wrap justify-end gap-[12px]">
          {options.info ? (
            <button
              type="button"
              onClick={onClose}
              className="bg-brand hover:bg-ocean inline-flex h-[46px] items-center rounded-[12px] px-[28px] text-[15px] font-bold text-white shadow-[0_4px_14px_rgba(22,131,216,0.25)]"
            >
              わかりました
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="border-border text-body-text hover:bg-page h-[46px] rounded-[12px] border bg-white px-[24px] text-[15px] font-bold"
              >
                {options.cancel ?? "やめる"}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className={`inline-flex h-[46px] items-center rounded-[12px] px-[28px] text-[15px] font-bold text-white shadow-[0_4px_14px_rgba(22,131,216,0.25)] ${
                  options.danger
                    ? "bg-red hover:bg-[#d94856]"
                    : "bg-brand hover:bg-ocean"
                }`}
              >
                {options.ok ?? "OK"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default OutboxConfirmModal;
