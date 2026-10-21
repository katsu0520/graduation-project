// 新規登録画面のルート（/signup）。
// レイアウト（Sidebar / Header）は付けない。(auth) グループのクロームなしレイアウト配下。
// S1 ではページ構成とステップ表示のみを担当し、本体は SignupView を描画するだけにする。
export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import SignupView from "@/components/auth/SignupView";
import { getSignupOptions } from "@/lib/repository/profileRepository";

export const metadata: Metadata = {
  title: "新規登録 | POSSE PORT",
  description:
    "POSSE PORT のアカウントを新規登録します（招待コードが必要です）。",
};

export default async function SignupPage() {
  const options = await getSignupOptions();
  return <SignupView options={options} />;
}
