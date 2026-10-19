// 認証系画面（ログイン・新規登録）共通の背景。
// 元デザインの .bg i を再現した、淡いグラデーション円を4つ固定配置する。
// 白背景に海と空の青がゆるく流れる印象。装飾のみなので aria-hidden。

function AuthBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <span
        className="absolute rounded-full opacity-75 blur-[70px]"
        style={{
          width: 560,
          height: 360,
          left: -120,
          top: -80,
          background: "radial-gradient(closest-side, #BFE7FA, transparent)",
        }}
      />
      <span
        className="absolute rounded-full opacity-55 blur-[70px]"
        style={{
          width: 620,
          height: 420,
          right: -160,
          top: "12%",
          background: "radial-gradient(closest-side, #9ED3F5, transparent)",
        }}
      />
      <span
        className="absolute rounded-full opacity-75 blur-[70px]"
        style={{
          width: 640,
          height: 380,
          left: "18%",
          bottom: -170,
          background: "radial-gradient(closest-side, #CFEAFB, transparent)",
        }}
      />
      <span
        className="absolute rounded-full opacity-50 blur-[70px]"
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

export default AuthBackground;
