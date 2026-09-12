// お知らせ一覧の1行。未読ドット・タグ・タイトル・受信時刻を表示する。
// クリックで詳細モーダルを開く。
import { tagColorClass, type Notice } from "@/components/home/types";

type NoticeRowProps = {
    notice: Notice;
    onClick: (id: string) => void;
};

function NoticeRow({ notice, onClick }: NoticeRowProps) {
    return (
        <div
            onClick={() => onClick(notice.id)}
            className="flex cursor-pointer flex-col gap-1 border-b border-gray-200 py-3 transition-colors last:border-b-0 last:pb-0 hover:bg-[#fafbfd]"
        >
            <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                    {/* 未読ドット（未読のみ表示） */}
                    <span className="flex w-2 shrink-0 items-center justify-center">
                        {!notice.read && (
                            <span className="size-2 rounded-full bg-[#ff5c5c]" />
                        )}
                    </span>

                    {/* タグ */}
                    <span
                        className={`inline-flex rounded px-2 py-0.5 text-[13px] font-medium whitespace-nowrap ${tagColorClass[notice.tagVariant]}`}
                    >
                        {notice.tag}
                    </span>

                    {/* タイトル（未読は太字） */}
                    <span
                        className={`text-md truncate hover:text-[#0071bc] hover:underline ${notice.read ? "font-normal" : "font-bold"}`}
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
