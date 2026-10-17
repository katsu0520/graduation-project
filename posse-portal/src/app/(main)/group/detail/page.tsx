// グループ詳細ページのルート（/group/detail?id=...）。
// レイアウト（Sidebar / Header）は app/(main)/layout.tsx が (main) グループ共通で付与するため、
// ここではクエリ ?id= を読み取り、本体の GroupDetailPage に渡すだけにする。
//
// Next.js 16 では searchParams は Promise で渡るため、サーバーコンポーネントで await してから
// クライアントコンポーネント（GroupDetailPage）へ id を渡す。
import GroupDetailPage from "@/components/groupDetail/GroupDetailPage";

export default async function GroupDetailRoute({
  searchParams,
}: PageProps<"/group/detail">) {
  const { id } = await searchParams;
  // ?id= は単一文字列を想定。配列で来た場合は先頭を使う。
  const groupId = Array.isArray(id) ? id[0] : id;
  return <GroupDetailPage groupId={groupId} />;
}
