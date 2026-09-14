import type { Notice } from "@/types/notice";
import { formatRelativeDateTime } from "@/lib/formatDate";

type NoticeRowProps = {
  notice: Notice;
};

const tagColorClass: Record<number, string> = {
  1: "bg-[#e6f4fb] text-[#0b6b8a]",
  2: "bg-[#eaf7ee] text-[#2e7d32]",
  3: "bg-[#f3f4f6] text-[#4b5563]",
  4: "bg-[#fee2e2] text-[#b91c1c]",
  5: "bg-[#ede9fe] text-[#6d28d9]",
};

function NoticeRow({ notice }: NoticeRowProps) {
  return (
    <div className="flex flex-col gap-1 border-b border-gray-200 py-3 last:border-b-0 last:pb-0">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          {/* 未読ドット（未読のみ表示） */}
          <span className="flex w-2 shrink-0 items-center justify-center">
            {!notice.read && (
              <span className="size-1.5 rounded-full bg-[#ff5c5c]" />
            )}
          </span>

          {/* タグ */}
          <span
            className={`inline-flex rounded px-2 py-0.5 text-[13px] font-medium whitespace-nowrap ${tagColorClass[notice.groupId]}`}
          >
            {notice.groupName}
          </span>

          {/* タイトル（未読は太字） */}
          <span
            className={`text-md truncate ${notice.read ? "font-normal" : "font-bold"}`}
          >
            {notice.title}
          </span>
        </div>

        {/* 受信時刻 */}
        <span className="shrink-0 text-sm whitespace-nowrap text-gray-400">
          {formatRelativeDateTime(notice.publishedAt)}
        </span>
      </div>
    </div>
  );
}

export default NoticeRow;
