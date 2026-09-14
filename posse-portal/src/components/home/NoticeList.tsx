import CardSection from "@/components/common/CardSection";
import NoticeRow from "@/components/home/NoticeRow";
import type { Notice } from "@/types/notice";

type NoticeListProps = {
  notices: Notice[];
};

function NoticeList({ notices }: NoticeListProps) {
  return (
    <CardSection title="お知らせ">
      {notices.length > 0 ? (
        <div className="flex flex-col">
          {notices.map((notice) => (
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
