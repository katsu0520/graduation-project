"use client";
import { useState } from "react";
import CardSection from "@/components/common/CardSection";
import NoticeRow from "@/components/home/NoticeRow";
import NoticeTaskDetailModal from "./NoticeTaskDetailModal";
import type { NoticeWithTask } from "@/types/notice";

type NoticeListProps = {
  notices: NoticeWithTask[];
};

function NoticeList({ notices }: NoticeListProps) {
  const [selected, setSelected] = useState<NoticeWithTask | null>(null);
  return (
    <CardSection title="お知らせ">
      {notices.length > 0 ? (
        <div className="flex flex-col">
          {notices.map((notice) => (
            <button
              key={notice.id}
              type="button"
              onClick={() => setSelected(notice)}
            >
              <NoticeRow key={notice.id} notice={notice} />
            </button>
          ))}
        </div>
      ) : (
        <p className="text-md text-gray-400">お知らせはありません。</p>
      )}

      {selected && (
        <NoticeTaskDetailModal
          title={selected.title}
          notice={selected}
          task={selected.task}
          onClose={() => setSelected(null)}
        />
      )}
    </CardSection>
  );
}

export default NoticeList;
