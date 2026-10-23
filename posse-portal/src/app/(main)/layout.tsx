import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import MobileNav from "@/components/layout/MobileNav";
import { getGroups } from "@/lib/repository/groupRepository";
import { getHeaderProfile } from "@/lib/repository/profileRepository";
import { HONBU_ROLE_NAME, GROUP_CREATER_ROLE_NAMES } from "@/lib/constants";

// アプリ本体（ホーム・やること・お知らせ・グループ等）の共通レイアウト。
// PC（lg 以上）: サイドバー＋ヘッダーの「外枠（クローム）」を付与する。
// SP（lg 未満）: サイドバー/ヘッダーを隠し、代わりに MobileNav（SPヘッダー＋ドロワー＋下部タブバー）を出す。
// ルートグループ "(main)" は URL には現れないため、各ページのパスは従来どおり。
export default async function MainLayout({ children }: LayoutProps<"/">) {
  const [groups, profile] = await Promise.all([
    getGroups(),
    getHeaderProfile(),
  ]);

  const isHonbu = profile.roleNames.includes(HONBU_ROLE_NAME);
  const canCreateNotice = profile.roleNames.some((roleName) =>
    GROUP_CREATER_ROLE_NAMES.includes(roleName),
  );

  return (
    <div className="flex min-h-screen">
      {/* PC 用サイドバー（SP では非表示） */}
      <div className="hidden lg:block">
        <Sidebar
          groups={groups}
          isHonbu={isHonbu}
          canCreateNotice={canCreateNotice}
        />
      </div>

      <div className="min-w-0 flex-1">
        {/* PC 用ヘッダー（SP では非表示） */}
        <div className="hidden lg:block">
          <Header />
        </div>

        {/* SP 用ナビ（ヘッダー＋ドロワー＋下部タブバー）。PC では非表示。 */}
        <div className="lg:hidden">
          <MobileNav
            profile={profile}
            groups={groups}
            isHonbu={isHonbu}
            canCreateNotice={canCreateNotice}
          />
        </div>

        {/* SP は下部タブバー分の余白を確保（PC では余白なし） */}
        <main className="pb-[64px] lg:pb-0">{children}</main>
      </div>
    </div>
  );
}
