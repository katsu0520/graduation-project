// 新デザインサイドバーのメニュー定義。
// href はページ未作成のためプレースホルダ("#")。ページ作成後に差し替える。

export type SidebarSubItem = {
  label: string;
  href: string;
  // 未読などを示す赤ドット
  dot?: boolean;
};

export type SidebarNavItem = {
  key: string;
  label: string;
  href: string;
  // lucide 相当の SVG を識別するキー
  icon: SidebarIconKey;
  // 子メニュー（展開式）。省略時はフラットなリンク。
  subItems?: SidebarSubItem[];
  // 初期状態で展開しておくか
  defaultOpen?: boolean;
};

export type SidebarIconKey =
  | "home"
  | "check"
  | "bell"
  | "folder"
  | "pen"
  | "users";

export const sidebarNav: SidebarNavItem[] = [
  {
    key: "home",
    label: "ホーム",
    href: "#",
    icon: "home",
    defaultOpen: true,
    subItems: [
      { label: "やること一覧", href: "#", dot: true },
      { label: "お知らせ一覧", href: "#" },
    ],
  },
  {
    key: "group",
    label: "グループ",
    href: "#",
    icon: "folder",
    // グループ一覧は将来ダミーデータから動的生成する想定。
    // 現状はデザイン再現のため空の展開枠を用意する。
    subItems: [],
  },
  {
    key: "outbox",
    label: "情報発信",
    href: "#",
    icon: "pen",
  },
  {
    key: "users",
    label: "ユーザー管理",
    href: "#",
    icon: "users",
  },
];
