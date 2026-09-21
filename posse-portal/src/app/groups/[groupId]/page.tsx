import { notFound } from "next/navigation";
import PageContainer from "@/components/common/PageContainer";
import GroupDetailView from "@/components/group-detail/GroupDetailView";
import { getGroupDetail } from "@/lib/repository/groupRepository";

export default async function GroupDetailPage(
  props: PageProps<"/groups/[groupId]">,
) {
  const { groupId } = await props.params;
  const group = await getGroupDetail(Number(groupId));

  if (!group) notFound();

  return (
    <PageContainer>
      <GroupDetailView group={group} />
    </PageContainer>
  );
}
