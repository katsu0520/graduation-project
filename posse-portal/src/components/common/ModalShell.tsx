// 詳細モーダルで共有する汎用モーダル外枠。画面非依存。
"use client";

import { useEffect, type ReactNode } from "react";

type ModalShellProps = {
    title: string;
    onClose: () => void;
    children: ReactNode;
    footer: ReactNode;
};

function ModalShell({ title, onClose, children, footer }: ModalShellProps) {
    // Esc キーで閉じる
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [onClose]);

    return (
        // オーバーレイ（背景クリックで閉じる）
        <div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-[rgba(20,20,25,0.55)] p-10"
            onClick={onClose}
        >
            {/* モーダル本体（クリックの伝播を止める） */}
            <div
                className="flex max-h-[85vh] w-[calc(100vw-520px)] max-w-[980px] min-w-[480px] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_70px_rgba(0,0,0,0.32)]"
                onClick={(e) => e.stopPropagation()}
            >
                {/* ヘッダー */}
                <div className="flex flex-shrink-0 items-start justify-between gap-4 border-b border-gray-200 px-8 py-[26px]">
                    <div className="text-[21px] leading-[1.4] font-bold text-[#2b2b2b]">
                        {title}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="閉じる"
                        className="shrink-0 cursor-pointer border-none bg-transparent p-1 text-[22px] leading-none text-gray-400 hover:text-[#2b2b2b]"
                    >
                        ✕
                    </button>
                </div>

                {/* スクロール領域 */}
                <div className="flex flex-col gap-5 overflow-y-auto px-8 pt-6 pb-8">
                    {children}
                </div>

                {/* フッター */}
                <div className="flex flex-shrink-0 justify-end border-t border-gray-200 px-8 py-[18px]">
                    {footer}
                </div>
            </div>
        </div>
    );
}

export default ModalShell;
