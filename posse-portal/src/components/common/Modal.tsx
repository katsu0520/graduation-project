"use client";

// お知らせ詳細／タスク詳細など、各種詳細表示から再利用する共通モーダル。
// お知らせ・タスク固有の内容は持たず、header（title + 閉じるボタン）／
// スクロール可能な本文（children）／任意のfooter だけを提供する。
// 開閉は isOpen（Props/state）で制御し、DOM 直接操作は行わない。

import { type ReactNode } from "react";

type ModalProps = {
  // true のときだけモーダルを表示する。false のときは何も描画しない。
  isOpen: boolean;
  // header 左に表示するタイトル。
  title: string;
  // 閉じるボタン押下時に呼ばれる。
  onClose: () => void;
  // スクロール可能な本文領域に表示する内容。
  children: ReactNode;
  // 渡された場合のみ、モーダル下部に footer を表示する。
  footer?: ReactNode;
};

function Modal({ isOpen, title, onClose, children, footer }: ModalProps) {
  // isOpen === false のときは表示しない。
  if (!isOpen) {
    return null;
  }

  return (
    // 全画面 overlay（元: position:fixed / inset:0 / rgba(15,25,45,0.55) / 中央寄せ / z-index:200 / padding:40px）
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-10"
      style={{ background: "rgba(15,25,45,0.55)" }}
    >
      {/* モーダル本体（白背景 / 角丸18px / 最大幅980px / 最大高さ85vh / 縦flex / overflow hidden /
          shadow は元HTML .modal-box の水色シャドウ: 0 24px 70px rgba(191,231,250,.65)） */}
      <div className="flex max-h-[85vh] w-full max-w-[980px] flex-col overflow-hidden rounded-[18px] bg-white shadow-[0_24px_70px_rgba(191,231,250,0.65)]">
        {/* header（元: padding 26px 32px / 下border #E3EDF4 / title 21px 太字 色は --text 継承） */}
        <div className="border-border flex items-center justify-between border-b px-8 py-[26px]">
          <h2 className="text-text text-[21px] font-bold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="text-muted hover:text-text -mr-2 flex h-9 w-9 items-center justify-center rounded-full transition-colors"
          >
            <svg
              width={20}
              height={20}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {/* 本文領域（本文のみ縦スクロール。元: overflow-y auto / padding 24px 32px 32px / 縦flex / gap 20px） */}
        <div className="flex flex-col gap-5 overflow-y-auto px-8 pt-6 pb-8">
          {children}
        </div>

        {/* footer（渡されたときのみ表示。元: padding 18px 32px / 上border #E3EDF4 / 右寄せ） */}
        {footer && (
          <div className="border-border flex flex-nowrap items-center justify-center gap-[8px] border-t px-4 py-[14px] sm:justify-end sm:px-8 sm:py-[18px]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export default Modal;
