// お知らせ一覧セクション。お知らせ配列を新着順に並べて一覧表示する。
import CardSection from "@/components/common/CardSection";
import NoticeRow from "@/components/home/NoticeRow";

export type Notice = {
    id: string;
    tag: string;
    tagVariant: "mu" | "nechu" | "all" | "deadline" | "class";
    title: string;
    time: string;
    read: boolean;
};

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
    const sortedNotices = [...notices].sort(
        (a, b) => dateSortValue(b.time) - dateSortValue(a.time),
    );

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
                    <NoticeRow key={notice.id} notice={notice} />
                ))}
                </div>
            ) : (
                <p className="text-md text-gray-400">お知らせはありません。</p>
            )}
        </CardSection>
    );
}

export default NoticeList;
