import GroupNoticeItem from "./GroupNoticeItem";
import type { NoticeWithTask } from "@/types/notice";

type GroupNoticeListProps = {
  notices: NoticeWithTask[];
};

function GroupNoticeList({ notices }: GroupNoticeListProps) {
  if (notices.length === 0) {
    return <p className="text-md text-gray-400">お知らせはありません。</p>;
  }

  return (
    <div className="flex flex-col">
      {notices.map((notice) => (
        <GroupNoticeItem key={notice.id} notice={notice} />
      ))}
    </div>
  );
}

export default GroupNoticeList;
