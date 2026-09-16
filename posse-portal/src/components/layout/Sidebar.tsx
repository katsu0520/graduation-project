import Image from "next/image";
import Link from "next/link";

type MenuItem = {
  label: string;
  icon: string;
  // 各ページ作成後にここへ相対パスを入れる（例: "/tasks"）。
  href: string;
};

const menuItems: MenuItem[] = [
  { label: "ホーム", icon: "/sidebar/home.icon.png", href: "/" },
  { label: "タスク一覧", icon: "/sidebar/task.icon.png", href: "#" },
  {
    label: "お知らせ一覧",
    icon: "/sidebar/notification.icon.png",
    href: "/notices",
  },
  { label: "グループ", icon: "/sidebar/group.icon.png", href: "#" },
  { label: "情報発信", icon: "/sidebar/outbox.icon.png", href: "#" },
];

const itemClassName =
  "flex items-center gap-3 rounded-lg px-3 py-2.5 font-medium hover:bg-gray-100";

function Sidebar() {
  return (
    <aside className="flex w-[260px] shrink-0 flex-col gap-8 border-r px-4 py-6">
      <Logo />
      <SidebarNav />
    </aside>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex size-7 items-center justify-center rounded-md bg-[#0071bc] font-bold text-white">
        P
      </div>
      <div className="text-2xl font-bold">POSSE Hub</div>
    </div>
  );
}

function SidebarNav() {
  return (
    <nav className="space-y-2">
      {menuItems.map((item) => (
        <Link key={item.label} href={item.href} className={itemClassName}>
          <Image src={item.icon} alt="" width={22} height={22} />
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}

export default Sidebar;
