import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import { getGroups } from "@/lib/repository/groupRepository";

// アプリ本体（ホーム・やること・お知らせ・グループ等）の共通レイアウト。
// サイドバー＋ヘッダーの「外枠（クローム）」をここで付与する。
// ルートグループ "(main)" は URL には現れないため、各ページのパスは従来どおり。
export default async function MainLayout({ children }: LayoutProps<"/">) {
  const groups = await getGroups();
  return (
    <div className="flex min-h-screen">
      <Sidebar groups={groups} />
      <div className="flex-1">
        <Header />
        <main>{children}</main>
      </div>
    </div>
  );
}
