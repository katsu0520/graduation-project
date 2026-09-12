// 本文テキスト中の URL をリンクに変換する汎用ユーティリティ。
// HTML版の linkify() を React 要素の配列として返すように移植したもの。
import { Fragment, type ReactNode } from "react";

// キャプチャグループ付きで split すると、URL 部分も結果配列に残る。
const URL_REGEX = /(https?:\/\/[^\s\n]+)/g;
const URL_TEST = /^https?:\/\//;

// テキストを受け取り、URL 部分を <a> に変換した ReactNode を返す。
export function linkify(text: string): ReactNode {
    const parts = text.split(URL_REGEX);

    return parts.map((part, index) => {
        if (URL_TEST.test(part)) {
            return (
                <a
                    key={index}
                    href={part}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0071bc] underline"
                >
                    {part}
                </a>
            );
        }
        return <Fragment key={index}>{part}</Fragment>;
    });
}
