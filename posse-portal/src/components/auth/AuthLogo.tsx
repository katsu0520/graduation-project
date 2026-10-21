// 認証系画面（ログイン・新規登録）共通の画面上部ロゴ。
// 専用のロゴ画像アセットがまだ無いため、共通の LogoMark（円形マーク）＋
// POSSE / PORT の2段テキストで構成する。元デザインの .logo の位置づけ。

import LogoMark from "@/components/common/LogoMark";

function AuthLogo() {
  return (
    <div className="flex items-center gap-[10px]">
      <LogoMark size={44} ringWidth={3} />
      <div className="flex flex-col leading-none">
        <span className="text-brand-deep text-[26px] font-extrabold tracking-[0.5px]">
          POSSE
        </span>
        <span className="text-brand text-[14px] font-semibold tracking-[5px]">
          PORT
        </span>
      </div>
    </div>
  );
}

export default AuthLogo;
