// ログイン画面の本体（L1: ページ構成とレイアウトのみ）。
// 元デザイン（login.html）の構造を Next.js + Tailwind v4 に移植する。
// L1 のスコープ: 淡い背景・ロゴ・中央のカード・見出し/説明・フッター。スマホでも崩れない。
// フォームの入力やログイン操作（L2）、パスワード再設定モーダル（L3）はこの段階では作らない。
//
// 配色・角丸・影などの数値は元デザインの値を踏襲し、カラーは globals.css の @theme トークンを使う。
// ロゴは専用画像アセットがまだ無いため、共通の LogoMark + POSSE/PORT テキストで表現する。

import LogoMark from "@/components/common/LogoMark";

// 背景の淡いグラデーション円（元デザインの .bg i を再現）。
// 固定配置・ぼかし・低い不透明度で、白背景に海と空の青がゆるく流れる印象を作る。
function BackgroundBlobs() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <span
        className="absolute rounded-full blur-[70px] opacity-75"
        style={{
          width: 560,
          height: 360,
          left: -120,
          top: -80,
          background: "radial-gradient(closest-side, #BFE7FA, transparent)",
        }}
      />
      <span
        className="absolute rounded-full blur-[70px] opacity-55"
        style={{
          width: 620,
          height: 420,
          right: -160,
          top: "12%",
          background: "radial-gradient(closest-side, #9ED3F5, transparent)",
        }}
      />
      <span
        className="absolute rounded-full blur-[70px] opacity-75"
        style={{
          width: 640,
          height: 380,
          left: "18%",
          bottom: -170,
          background: "radial-gradient(closest-side, #CFEAFB, transparent)",
        }}
      />
      <span
        className="absolute rounded-full blur-[70px] opacity-50"
        style={{
          width: 380,
          height: 300,
          right: "6%",
          bottom: -60,
          background: "radial-gradient(closest-side, #F8D9DF, transparent)",
        }}
      />
    </div>
  );
}

// 画面上部に置くロゴ（元デザインの .logo 相当）。
// 画像アセットが無いため、円形のロゴマーク + POSSE / PORT の2段テキストで構成する。
function LoginLogo() {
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

function LoginView() {
  return (
    // 元デザインの body: 中央寄せ・淡い背景・左右の余白。min-h-screen で縦も中央に。
    <div className="text-text relative flex min-h-screen items-center justify-center overflow-x-hidden bg-white px-4 py-8">
      <BackgroundBlobs />

      {/* .wrap: 中央カラム。ロゴ・カード・フッターを縦に並べる */}
      <main className="relative z-10 flex w-full max-w-[480px] flex-col items-center gap-[18px]">
        <LoginLogo />

        {/* .card: すりガラス調の白いカード。見出しと説明を入れる（フォームは L2） */}
        <section
          aria-labelledby="login-title"
          className="border-border flex w-full flex-col gap-[22px] rounded-[22px] border bg-white/95 px-9 py-8 backdrop-blur-[8px] max-[520px]:rounded-[18px] max-[520px]:px-5 max-[520px]:py-6"
          style={{ boxShadow: "0 10px 36px rgba(191,231,250,.95)" }}
        >
          <div>
            <h1
              id="login-title"
              className="text-brand-deep text-[22px] leading-[1.4] font-extrabold"
            >
              ログイン
            </h1>
            <p className="text-body-text mt-[6px] text-[14px] leading-[1.7]">
              登録したメールアドレスとパスワードを入力してください。
            </p>
          </div>

          {/* 新規登録への導線（遷移処理は後続。ここでは構造のみ） */}
          <p className="text-body-text text-center text-[14px]">
            はじめての方は{" "}
            <a
              href="/signup"
              className="text-brand font-bold hover:underline"
            >
              新規登録（招待コードが必要です）
            </a>
          </p>
        </section>

        {/* .foot: コピーライト */}
        <p className="text-muted text-center text-[12px]">
          © 2025 POSSE. All rights reserved.
        </p>
      </main>
    </div>
  );
}

export default LoginView;
