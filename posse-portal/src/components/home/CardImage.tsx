"use client";

// 画像表示 + フォールバックの共通コンポーネント。
// - image が設定されていればその写真を表示（object-cover で領域いっぱい）
// - image が無い / 読み込み失敗(onError) の場合は color 背景のフォールバック
//   （fallbackLabel を渡すと、フォールバック時に中央へプレースホルダ文言を表示）
// 子要素(children)は画像/フォールバックどちらの上にも重ねて表示する（タグ等）。
// おすすめカードの画像領域とバナーの画像領域で共用する。

import { useState } from "react";

type CardImageProps = {
  // 写真の URL。未設定なら color フォールバックを表示する。
  image?: string;
  // 写真が無い/失敗した場合の背景色（未設定時は既定の水色）。
  color?: string;
  // 代替テキスト。
  alt: string;
  // 画像が無い/失敗時に中央表示するプレースホルダ文言（省略時は何も出さない）。
  fallbackLabel?: string;
  // 外枠のクラス（高さ・角丸などを利用側で指定）。省略時はおすすめカード用の既定値。
  className?: string;
  // 画像/フォールバックの上に重ねる要素（タグ等）。
  children?: React.ReactNode;
};

// 背景色未設定時の既定色（groupData の GROUP_ICON_DEFAULT_COLOR と同値）。
const FALLBACK_COLOR = "#BFE7FA";

// 利用側で className 未指定のときの既定（おすすめカードの画像領域）。
const DEFAULT_CLASS = "relative h-[84px] w-full overflow-hidden";

function CardImage({
  image,
  color,
  alt,
  fallbackLabel,
  className,
  children,
}: CardImageProps) {
  // 画像読み込みに失敗したら true にして color フォールバックへ切り替える。
  const [failed, setFailed] = useState(false);

  const showImage = Boolean(image) && !failed;

  return (
    <div
      className={className ?? DEFAULT_CLASS}
      // 画像表示時も、読み込み中/透過時に色が見えるよう背景色は常に敷いておく。
      style={{ background: color ?? FALLBACK_COLOR }}
    >
      {showImage ? (
        // next/image ではなく通常の img を使用（任意の外部/ローカルURLをそのまま許可するため）。
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt={alt}
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        // フォールバック時のプレースホルダ文言（指定時のみ）。
        fallbackLabel && (
          <span className="text-brand-deep absolute inset-0 flex items-center justify-center px-[8px] text-center text-[12px] font-semibold opacity-70">
            {fallbackLabel}
          </span>
        )
      )}
      {children}
    </div>
  );
}

export default CardImage;
