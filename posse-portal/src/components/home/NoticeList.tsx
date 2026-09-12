// お知らせ一覧セクション。お知らせ配列を新着順に並べて一覧表示する。
// クリックで詳細モーダルを開き、開いた時点で既読にする。
"use client";

import { useState } from "react";
import CardSection from "@/components/common/CardSection";
import NoticeDetailModal from "@/components/home/NoticeDetailModal";
import NoticeRow from "@/components/home/NoticeRow";
import type { Notice } from "@/components/home/types";

type NoticeListProps = {
    notices: Notice[];
    viewAllHref?: string;
};

function dateSortValue(label: string): number {
    if (label.startsWith("今日")) return 100000;
    if (label === "昨日") return 99000;
    const m = label.match(/(\d+)月(\d+)日/);
    if (m) return parseInt(m[1], 10) * 100 + parseInt(m[2], 10);
    return 0;
}

function NoticeList({ notices, viewAllHref }: NoticeListProps) {
    const [items, setItems] = useState<Notice[]>(notices);
    const [openId, setOpenId] = useState<string | null>(null);

    const sortedNotices = [...items].sort(
        (a, b) => dateSortValue(b.time) - dateSortValue(a.time),
    );

    const openNotice = (id: string) => {
        // 開いた時点で既読にする（HTML版の openNoticeModal 相当）
        setItems((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
        );
        setOpenId(id);
    };

    const openNoticeItem = items.find((n) => n.id === openId) ?? null;

    return (
        <CardSection
            title="お知らせ"
            viewAllHref={viewAllHref}
            viewAllLabel="すべてのお知らせを見る →"
        >
            {/* お知らせ一覧（件数は可変・新着順） */}
            {sortedNotices.length > 0 ? (
                <div className="flex flex-col">
                    {sortedNotices.map((notice) => (
                        <NoticeRow
                            key={notice.id}
                            notice={notice}
                            onClick={openNotice}
                        />
                    ))}
                </div>
            ) : (
                <p className="text-md text-gray-400">お知らせはありません。</p>
            )}

            {/* 詳細モーダル */}
            {openNoticeItem && (
                <NoticeDetailModal
                    notice={openNoticeItem}
                    onClose={() => setOpenId(null)}
                />
            )}
        </CardSection>
    );
}

export default NoticeList;
