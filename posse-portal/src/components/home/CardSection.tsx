// 白いカード枠と見出し行を持つ共通セクション。タスク/お知らせ等の入れ物。
import Link from "next/link";
import type { ReactNode } from "react";

type CardSectionProps = {
    title: string;
    viewAllHref?: string;
    viewAllLabel?: string;
    children: ReactNode;
};

function CardSection({
    title,
    viewAllHref,
    viewAllLabel,
    children,
}: CardSectionProps) {
    return (
        <section className="flex flex-col gap-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        {/* 見出し行 */}
        <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">{title}</h2>
            {viewAllHref && (
            <Link
                href={viewAllHref}
                className="shrink-0 font-semibold text-[#0071bc]"
            >
                {viewAllLabel}
            </Link>
            )}
        </div>

        {children}
        </section>
    );
}

export default CardSection;
