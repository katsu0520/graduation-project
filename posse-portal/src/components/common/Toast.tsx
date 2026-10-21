"use client";

// 画面下中央に短時間だけ出す通知バー（元HTML .toast / showToast を再現）。
// 元HTML:
//   .toast {
//     position:fixed; bottom:28px; left:50%; transform:translateX(-50%);
//     background:#1f2a37; color:#fff; padding:12px 24px; border-radius:8px;
//     font-size:15px; font-weight:600; box-shadow:0 6px 20px rgba(191,231,250,.6);
//     display:none; z-index:300;
//   }
//   showToast(msg): メッセージを表示し、2.4 秒後に自動で消す。
//
// 本コンポーネントは表示専用。表示する／しないは message（null で非表示）で親が制御し、
// 自動消去のタイマーは親から onDismiss を受け取って通知する（DOM 直接操作はしない）。

import { useEffect } from "react";

type ToastProps = {
  // 表示するメッセージ。null のときは何も描画しない。
  message: string | null;
  // 自動消去までのミリ秒（元HTML は 2400ms）。
  durationMs?: number;
  // 自動消去のタイミングで呼ばれる（親で message を null に戻す用）。
  onDismiss: () => void;
};

function Toast({ message, durationMs = 2400, onDismiss }: ToastProps) {
  // message が変わるたびにタイマーを張り直し、durationMs 経過で onDismiss を呼ぶ。
  useEffect(() => {
    if (message === null) {
      return;
    }
    const timer = setTimeout(onDismiss, durationMs);
    return () => clearTimeout(timer);
  }, [message, durationMs, onDismiss]);

  // 非表示（元HTML の display:none 相当）。
  if (message === null) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[28px] left-1/2 z-[300] -translate-x-1/2 rounded-[8px] bg-[#1f2a37] px-[24px] py-[12px] text-[15px] font-semibold text-white shadow-[0_6px_20px_rgba(191,231,250,0.6)]"
    >
      {message}
    </div>
  );
}

export default Toast;
