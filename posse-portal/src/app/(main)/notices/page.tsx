"use server";

import NoticeListView from "@/components/notices/NoticeListView";
import { getGroups } from "@/lib/repository/groupRepository";
import { getNotices } from "@/lib/repository/noticeRepository";

export default async function NoticesPage() {
  const [groups, notices] = await Promise.all([getGroups(), getNotices()]);

  return <NoticeListView groups={groups} notices={notices} />;
}
