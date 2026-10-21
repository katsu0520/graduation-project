import type { ReactNode } from "react";
import type { Viewport } from "next";

// 認証系（ログイン等）の共通レイアウト。
// L1 の要件どおり、ヘッダー・サイドバーは一切付けない「クロームなし」のレイアウト。
// 背景やカードの中央寄せは各ページ側（LoginView）で行う。

// モバイル表示の土台。
// - viewportFit: "cover" … ノッチ/ホームバー領域まで描画を広げ、env(safe-area-inset-*) を有効化。
// - themeColor: スマホのアドレスバー等の色（元デザインの theme-color #FFFFFF）。
// - initialScale: 1 で等倍表示。
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFFFFF",
};

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
