// お知らせ一覧の1行。未読ドット・タグ・タイトル・受信時刻を表示する。
import { tagColorClass } from "@/components/common/badge";
import { TagBadge } from "@/components/common/Badges";
import Dot from "@/components/common/Dot";
import type { Notice } from "@/components/home/NoticeList";

type NoticeRowProps = {
    notice: Notice;
};

function NoticeRow({ notice }: NoticeRowProps) {
    return (
        <div className="flex flex-col gap-1 border-b border-gray-200 py-3 last:border-b-0 last:pb-0">
        <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
            {/* 未読ドット（未読のみ表示） */}
            <Dot show={!notice.read} wrapperClassName="w-2" />

            {/* タグ */}
            <TagBadge
                label={notice.tag}
                colorClass={tagColorClass[notice.tagVariant]}
                className="whitespace-nowrap"
            />

            {/* タイトル（未読は太字） */}
            <span
                className={`text-md truncate ${notice.read ? "font-normal" : "font-bold"}`}
            >
                {notice.title}
            </span>
            </div>

            {/* 受信時刻 */}
            <span className="shrink-0 text-sm whitespace-nowrap text-gray-400">
            {notice.time}
            </span>
        </div>
        </div>
    );
}

export default NoticeRow;
