// ホーム画面右カラム下部のバナー。
// 青系グラデーション背景 + キャッチコピー + バナー画像(フォールバック付き) +
// 「POSSE PORT」+「詳しく見る →」ボタン。元HTML の .banner を再現する。
//
// 画像は共通の CardImage（画像フォールバック）を再利用。画像が無い/失敗時は
// 「バナー画像挿入エリア」のプレースホルダを表示する。
// 遷移先は仕様未定のため、href 省略時はボタン（視覚のみ）として描画する（勝手に URL を決めない）。

import Link from "next/link";
import CardImage from "@/components/home/CardImage";

type HomeBannerProps = {
  // バナー画像の URL。未設定/読み込み失敗時はプレースホルダ表示。
  imageSrc?: string;
  // 「詳しく見る」の遷移先。未設定なら遷移しないボタンとして描画する。
  href?: string;
};

// 既定の画像パス（public 配下）。未配置なら CardImage のフォールバックが働く。
const DEFAULT_IMAGE = "/banner.jpg";

// 「詳しく見る →」ボタン共通クラス（白背景 + 濃紺文字 / 元HTML 準拠）。
const BUTTON_CLASS =
  "text-brand-deep inline-flex shrink-0 items-center rounded-[8px] bg-white px-[14px] py-[7px] text-[13px] font-bold transition-colors hover:bg-white/90";

function HomeBanner({ imageSrc = DEFAULT_IMAGE, href }: HomeBannerProps) {
  return (
    // .banner: 青系グラデ / 白文字 / border 無し / 角丸 / 最低高さ210px / 縦配置 space-between
    <section
      className="flex min-h-[210px] min-w-0 flex-col justify-between gap-[12px] overflow-hidden rounded-[16px] p-[18px] text-white"
      style={{
        background:
          "linear-gradient(160deg, #173B63, #0878BE 60%, #58B8E8 130%)",
      }}
    >
      {/* 上: キャッチコピー（PC で2行） */}
      <p className="text-[16px] leading-[1.5] font-bold">
        あなたの次の経験を、
        <br />
        一緒に見つけよう。
      </p>

      {/* 中央: バナー画像領域（flex-1 / 最低80px / 角丸）。画像フォールバックは CardImage に委譲 */}
      <CardImage
        image={imageSrc}
        alt="POSSE PORT バナー"
        fallbackLabel="バナー画像挿入エリア"
        color="rgba(255,255,255,0.15)"
        className="relative min-h-[80px] w-full flex-1 overflow-hidden rounded-[10px]"
      />

      {/* 下: ブランド名 + 「詳しく見る →」 */}
      <div className="flex items-center justify-between gap-[8px]">
        <span className="text-[13px] font-extrabold tracking-[1px]">
          POSSE PORT
        </span>
        {href ? (
          <Link href={href} className={BUTTON_CLASS}>
            詳しく見る →
          </Link>
        ) : (
          <button type="button" className={BUTTON_CLASS}>
            詳しく見る →
          </button>
        )}
      </div>
    </section>
  );
}

export default HomeBanner;
