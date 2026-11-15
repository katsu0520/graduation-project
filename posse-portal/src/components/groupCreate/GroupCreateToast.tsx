"use client";

// グループ作成・フォルダ管理ページの通知バー（元HTML .toast / showToast）。
// 共通の Toast とは元HTMLの見た目が違うため、このページ用に用意する。
//
// 元HTML:
//   .toast { fixed / bottom:28px / left:50% / translateX(-50%) / bg:#17324D / color:#fff /
//            padding:12px 24px / radius:10px / 14.5px / 700 / shadow:0 6px 20px rgba(0,0,0,.2) /
//            z-index:300 / text-align:center / max-width:90vw }
//   showToast(msg): 2600ms で自動的に消える。

import { useEffect } from "react";

type GroupCreateToastProps = {
  // 表示するメッセージ。null のときは何も描画しない。
  message: string | null;
  onDismiss: () => void;
};

const DURATION_MS = 2600;

function GroupCreateToast({ message, onDismiss }: GroupCreateToastProps) {
  useEffect(() => {
    if (message === null) return;
    const timer = setTimeout(onDismiss, DURATION_MS);
    return () => clearTimeout(timer);
  }, [message, onDismiss]);

  if (message === null) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[28px] left-1/2 z-[300] max-w-[90vw] -translate-x-1/2 rounded-[10px] bg-[#17324D] px-[24px] py-[12px] text-center text-[14.5px] font-bold text-[#FFFFFF] shadow-[0_6px_20px_rgba(0,0,0,0.2)]"
    >
      {message}
    </div>
  );
}

export default GroupCreateToast;
