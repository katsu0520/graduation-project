import PageContainer from "@/components/common/PageContainer";
import GroupCreateForm from "@/components/group-create/GroupCreateForm";
import { getRoster } from "@/lib/repository/rosterRepository";

export default async function GroupCreatePage() {
  const roster = await getRoster();

  return (
    <PageContainer>
      <GroupCreateForm roster={roster} />
    </PageContainer>
  );
}
