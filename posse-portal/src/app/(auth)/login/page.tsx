// ログイン画面のルート（/login）。
// レイアウト（Sidebar / Header）は付けない。(auth) グループのクロームなしレイアウト配下。
// L1 ではページ構成とレイアウトのみを担当し、本体は LoginView を描画するだけにする。
import type { Metadata } from "next";
import LoginView from "@/components/auth/LoginView";

export const metadata: Metadata = {
  title: "ログイン | POSSE PORT",
  description: "POSSE PORT にログインします。",
};

export default function LoginPage() {
  return <LoginView />;
}
