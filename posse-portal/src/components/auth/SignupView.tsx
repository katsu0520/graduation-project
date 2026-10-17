// 新規登録画面の本体。
// S1: ページ構成とステップ表示（背景・ロゴ・カード・フッター＋3段階の進捗表示）。
//     ログイン画面と共通の背景（AuthBackground）・ロゴ（AuthLogo）を再利用する。
// S2〜S4（招待コード入力・アカウント情報入力・登録処理）はこの段階では未実装のため、
// ここではステップ1の見出し・説明と、ログインへの導線だけを置く。フォーム本体は後続。

import AuthBackground from "@/components/auth/AuthBackground";
import AuthLogo from "@/components/auth/AuthLogo";
import SignupSteps from "@/components/auth/SignupSteps";

function SignupView() {
  return (
    <div className="text-text relative flex min-h-screen items-center justify-center overflow-x-hidden bg-white px-4 py-8">
      <AuthBackground />

      <main className="relative z-10 flex w-full max-w-[480px] flex-col items-center gap-[18px]">
        <AuthLogo />

        <section
          aria-labelledby="signup-title"
          className="border-border flex w-full flex-col gap-[22px] rounded-[22px] border bg-white/95 px-9 py-8 backdrop-blur-[8px] max-[520px]:rounded-[18px] max-[520px]:px-5 max-[520px]:py-6"
          style={{ boxShadow: "0 10px 36px rgba(191,231,250,.95)" }}
        >
          {/* 3段階の進捗表示（S1 ではステップ1固定） */}
          <SignupSteps current={1} />

          <div>
            <h1
              id="signup-title"
              className="text-brand-deep text-[22px] leading-[1.4] font-extrabold"
            >
              新規登録
            </h1>
            <p className="text-body-text mt-[6px] text-[14px] leading-[1.7]">
              運営から受け取った招待コードを入力してください。招待コードがないと登録できません。
            </p>
          </div>

          {/* ログインへの導線 */}
          <p className="text-body-text text-center text-[14px]">
            すでにアカウントをお持ちの方は{" "}
            <a href="/login" className="text-brand font-bold hover:underline">
              ログイン
            </a>
          </p>
        </section>

        <p className="text-muted text-center text-[12px]">
          © 2025 POSSE. All rights reserved.
        </p>
      </main>
    </div>
  );
}

export default SignupView;
