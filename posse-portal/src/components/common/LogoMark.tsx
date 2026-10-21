// POSSE PORT の円形ロゴマーク（conic-gradient アイコン + 内側の白いリング）。
// サイドバーのロゴと Hero のブランド表記で共通利用し、同じロゴを重複実装しないための共有部品。
// 元デザインの .logo-icon の値を踏襲。

type LogoMarkProps = {
  // 直径（px）。元デザインの .logo-icon は 30px。
  size?: number;
  ringWidth?: number;
};

function LogoMark({ size = 30, ringWidth = 2 }: LogoMarkProps) {
  return (
    <div
      className="shrink-0 rounded-full"
      style={{
        width: size,
        height: size,
        background:
          "conic-gradient(from 210deg, #8DDBEA, #1683D8 55%, #173B63 100%)",
        boxShadow: `inset 0 0 0 ${ringWidth}px rgba(255,255,255,.5)`,
      }}
    />
  );
}

export default LogoMark;
