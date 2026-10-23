// POSSE PORT のサービスロゴ（public/logo.png）。ロゴ内に「POSSE PORT」の文字を含む画像。
// サイドバー・Hero・認証画面などで共通利用し、同じロゴを重複実装しないための共有部品。
// 画像内に文字があるため円形クロップはせず、縦(size)を基準に横は元画像の比率で表示する。

type LogoMarkProps = {
  // 高さ（px）。従来の円形マーク時の直径に相当。横幅は元画像の比率で自動。
  size?: number;
  // 旧API互換のため残す（現在は未使用）。
  ringWidth?: number;
};

function LogoMark({ size = 30 }: LogoMarkProps) {
  return (
    // 任意のローカル画像をそのまま使うため通常の img を使用（他のロゴ/画像と同方針）。
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logo.png"
      alt="POSSE PORT ロゴ"
      className="block w-auto shrink-0 object-contain"
      style={{ height: size }}
    />
  );
}

export default LogoMark;
