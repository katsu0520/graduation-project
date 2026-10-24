// 認証系画面（ログイン・新規登録）共通の画面上部ロゴ。
// 共通の LogoMark（public/logo.png）を中央寄せで表示する。

import LogoMark from "@/components/common/LogoMark";

function AuthLogo() {
  return (
    <div className="flex w-full items-center justify-center gap-[10px]">
      <LogoMark size={88} />
    </div>
  );
}

export default AuthLogo;
