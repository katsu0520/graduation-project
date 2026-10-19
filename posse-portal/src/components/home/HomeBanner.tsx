"use client";

// ホーム画面右カラム下部のバナー。
// 仕様:
//   - バナー画像がある場合: セクションの四角領域いっぱいに画像を表示する（背景グラデ・コピー・ロゴ・ボタンは出さない）。
//   - バナー画像が無い / 読み込み失敗の場合: セクションごと描画しない（何も表示しない）。
//
// 画像のロード失敗もセクション非表示に含めるため、ここで失敗状態を自前管理する
// （CardImage は失敗時にフォールバックを出すため、全面画像＋非表示要件には使わない）。

import Link from "next/link";
import { useState } from "react";

type HomeBannerProps = {
  // バナー画像の URL。未設定なら何も表示しない（セクションごと非表示）。
  imageSrc?: string;
  // 「詳しく見る」の遷移先。設定時のみ画像全体をリンクにする。
  href?: string;
};

function HomeBanner({ imageSrc, href }: HomeBannerProps) {
  // 画像読み込みに失敗したら true。以降セクションごと非表示にする。
  const [failed, setFailed] = useState(false);

  // 画像が無い / 失敗したらセクションごと描画しない。
  if (!imageSrc || failed) {
    return null;
  }

  // バナー画像（四角領域いっぱい。元の最低高さ 210px を踏襲）。
  const image = (
    // next/image ではなく通常の img を使用（任意の外部/ローカルURLをそのまま許可するため）。
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imageSrc}
      alt="POSSE PORT バナー"
      onError={() => setFailed(true)}
      className="absolute inset-0 size-full object-cover"
    />
  );

  return (
    // 四角のセクション（角丸・影は他カードと統一）。中身は画像のみを全面表示する。
    <section className="shadow-sky relative min-h-[210px] min-w-0 overflow-hidden rounded-[16px]">
      {href ? (
        <Link href={href} className="absolute inset-0 block">
          {image}
        </Link>
      ) : (
        image
      )}
    </section>
  );
}

export default HomeBanner;
