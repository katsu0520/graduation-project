// 新デザインのサイドバー本体。
// 元デザインの .sidebar / .sidebar-scroll / .nav-menu を px・色まで再現。
// グループ項目の子メニューは、現在ユーザーが所属するグループ（getMyGroups）を注入する。

import SidebarFooter from "./SidebarFooter";
import SidebarLogo from "./SidebarLogo";
import SidebarMenuItem from "./SidebarMenuItem";
import { sidebarNav, type SidebarNavItem } from "./sidebarNav.config";
import { getMyGroups } from "@/lib/repository/groupRepository";

async function Sidebar() {
  // 自分が見えるグループを取得（現状はダミーデータ）。
  const myGroups = await getMyGroups();

  // config の "group" 項目の subItems を、取得したグループで差し替える。
  // 他の項目はそのまま。
  const navItems: SidebarNavItem[] = sidebarNav.map((item) =>
    item.key === "group"
      ? {
          ...item,
          subItems: myGroups.map((g) => ({
            label: g.name,
            href: "#",
            // 元デザインの丸カラーアイコン（iconSlot round + g.color）相当。
            colorDot: g.color,
          })),
        }
      : item,
  );

  return (
    // .sidebar: w:250px, bg:#fff, border-right:1px, flex-col, justify-between,
    //           padding:22px 14px, shrink-0, h:100vh, sticky top:0
    <aside className="border-border sticky top-0 flex h-screen w-[250px] shrink-0 flex-col justify-between border-r bg-white px-[14px] py-[22px]">
      {/* .sidebar-scroll: flex:1, min-h:0, overflow-y:auto */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <SidebarLogo />
        {/* .nav-menu: flex-col, gap:3px */}
        <nav className="flex flex-col gap-[3px]">
          {navItems.map((item) => (
            <SidebarMenuItem key={item.key} item={item} />
          ))}
        </nav>
      </div>
      <SidebarFooter />
    </aside>
  );
}

export default Sidebar;
