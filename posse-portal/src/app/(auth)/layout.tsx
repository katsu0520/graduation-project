import type { ReactNode } from "react";

// 認証系（ログイン等）の共通レイアウト。
// L1 の要件どおり、ヘッダー・サイドバーは一切付けない「クロームなし」のレイアウト。
// 背景やカードの中央寄せは各ページ側（LoginView）で行う。
export default function AuthLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
