"use client";

// おすすめカード上部の画像領域。
// - image が設定されていればその写真を表示
// - image が無い / 読み込み失敗(onError) の場合は color（既定: 水色）を背景にしたフォールバック
// 左上のタグ(children)は画像/フォールバックどちらの上にも重ねて表示する。

import { useState } from "react";

type CardImageProps = {
  // 写真の URL。未設定なら color フォールバックを表示する。
  image?: string;
  // 写真が無い/失敗した場合の背景色（グループカラー想定。未設定時は既定の水色）。
  color?: string;
  // 代替テキスト（タイトル等）。
  alt: string;
  // 左上に重ねるタグなど。
  children?: React.ReactNode;
};

// グループカラー未設定時の既定色（groupData の GROUP_ICON_DEFAULT_COLOR と同値）。
const FALLBACK_COLOR = "#BFE7FA";

function CardImage({ image, color, alt, children }: CardImageProps) {
  // 画像読み込みに失敗したら true にして color フォールバックへ切り替える。
  const [failed, setFailed] = useState(false);

  const showImage = Boolean(image) && !failed;

  return (
    <div
      className="relative h-[84px] w-full overflow-hidden"
      // 画像表示時も、読み込み中/透過時に色が見えるよう背景色は常に敷いておく。
      style={{ background: color ?? FALLBACK_COLOR }}
    >
      {showImage && (
        // next/image ではなく通常の img を使用（任意の外部/ローカルURLをそのまま許可するため）。
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt={alt}
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
      {children}
    </div>
  );
}

export default CardImage;
