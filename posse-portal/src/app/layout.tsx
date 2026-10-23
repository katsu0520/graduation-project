import type { Metadata } from "next";
import "./globals.css";

// アプリ全体のルートレイアウト。
// ここでは <html>/<body> と全ルート共通の設定（メタデータ・グローバルCSS）だけを持つ。
// サイドバー/ヘッダーといった「アプリ本体の外枠（クローム）」は (main) ルートグループの
// レイアウトに移し、ログインなどの画面はクロームなしのレイアウトを別グループで持てるようにする。
export const metadata: Metadata = {
  title: "POSSEポータル",
  description: "POSSE生向けの情報ポータル",
  icons: {
    icon: "/logo-2.png",
    shortcut: "/logo-2.png",
    apple: "/logo-2.png",
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
