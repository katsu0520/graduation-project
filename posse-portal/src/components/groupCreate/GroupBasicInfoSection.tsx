"use client";

// グループ作成タブの「基本情報」カード（元HTML buildPage の1枚目 .card-section.over-hero）。
//   名前（40文字）／ハッシュタグ名（15文字）／説明（400文字）／色／一覧用の画像／公開期間
// 入力値は親（GroupCreateForm）が持ち、ここは表示と変更通知だけを行う。
// 入力チェックとエラー表示は Issue6 で追加する。
//
// 元HTML（後勝ちの上書き適用後の最終値）:
//   .field            { flex-col / gap:7px / min-w:0 }
//   .field > label, .field-label { flex / items-center / gap:8px / flex-wrap / row-gap:2px / 700 / 14.5px / #17324D }
//   .req              { inline-flex / items-center / h:20px / padding:0 8px / radius:6px / bg:#FFF0F1 / #F05B68 / 11.5px / 700 }
//   .opt              { inline-flex / items-center / h:20px / padding:0 8px / radius:6px / bg:#EAF5FB / #718096 / 11.5px / 700 }
//   .hint-inline      { 12.5px / 500 / #718096 }
//   .count-inline     { margin-left:auto / 12px / 600 / #718096 }
//   .input            { w:100% / border:1px solid #E3EDF4 / radius:12px / bg:#fff / 15px / #17324D / padding:0 14px / h:44px }
//   .textarea         { h:auto / min-h:88px / padding:11px 14px / line-height:1.7 / resize:vertical }
//   ::placeholder     { #AAB7C4 }
//   :focus            { outline:none / border:#1683D8 / shadow:0 0 0 3px rgba(22,131,216,.12) }

import { useId, type ChangeEvent } from "react";
import GroupCreateSection from "@/components/groupCreate/GroupCreateSection";
import { SectionIcon } from "@/components/groupCreate/icons";
import type { GroupCategory } from "@/types/group";
import type { GroupBasicInfo } from "@/types/groupCreate";

// 文字数の上限（元HTML の maxlength）。
const NAME_MAX = 40;
const HASHTAG_MAX = 15;
const DESCRIPTION_MAX = 400;

// グループの色（元HTML COLORS）。並び順・表示名・色も元HTMLと同じ。
const COLOR_OPTIONS: {
  category: GroupCategory;
  label: string;
  fg: string;
  tint: string;
}[] = [
  { category: "mu", label: "ブルー（MU）", fg: "#0F5FA8", tint: "#BFE7FA" },
  {
    category: "yokomoku_group",
    label: "グリーン（横もく）",
    fg: "#1F7A56",
    tint: "#CDEFDD",
  },
  {
    category: "posse_group",
    label: "オレンジ（POSSE）",
    fg: "#A8452A",
    tint: "#F4B7A5",
  },
  {
    category: "harbors",
    label: "グレー（HBS関連）",
    fg: "#5B6B7C",
    tint: "#DEE4EB",
  },
  {
    category: "savari_group",
    label: "パープル（サバリ）",
    fg: "#5F45B8",
    tint: "#DDD3FA",
  },
  {
    category: "temporary_headquarters_group",
    label: "ピンク（本部主催のイベント）",
    fg: "#A8336A",
    tint: "#F8CFE0",
  },
];

const labelClass =
  "flex flex-wrap items-center gap-x-[8px] gap-y-[2px] text-[14.5px] leading-[normal] font-bold text-[#17324D]";
const inputClass =
  "w-full rounded-[12px] border border-solid border-[#E3EDF4] bg-[#FFFFFF] text-[15px] text-[#17324D] placeholder:text-[#AAB7C4] focus:border-[#1683D8] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none";
const btnSmallClass =
  "h-[34px] cursor-pointer rounded-[9px] border border-solid border-[#E3EDF4] bg-[#FFFFFF] px-[13px] text-[13px] font-bold hover:border-[#BFE7FA] hover:bg-[#E3F3FD]";

function RequiredBadge() {
  return (
    <span className="inline-flex h-[20px] items-center rounded-[6px] bg-[#FFF0F1] px-[8px] text-[11.5px] font-bold text-[#F05B68]">
      必須
    </span>
  );
}

function OptionalBadge() {
  return (
    <span className="inline-flex h-[20px] items-center rounded-[6px] bg-[#EAF5FB] px-[8px] text-[11.5px] font-bold text-[#718096]">
      任意
    </span>
  );
}

function HintInline({ children }: { children: string }) {
  return (
    <span className="text-[12.5px] font-medium text-[#718096]">{children}</span>
  );
}

function CountInline({ value, max }: { value: string; max: number }) {
  return (
    <span className="ml-auto text-[12px] font-semibold text-[#718096]">
      {value.length} / {max}
    </span>
  );
}

// クリップ（添付）アイコン（元HTML I.clip）。元: .img-pick svg { 15px }
function ClipIcon() {
  return (
    <svg
      className="size-[15px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );
}

type GroupBasicInfoSectionProps = {
  value: GroupBasicInfo;
  onChange: (patch: Partial<GroupBasicInfo>) => void;
  // アーカイブ日の下限（今日。YYYY-MM-DD）。
  minEndsOn: string;
  onToast: (message: string) => void;
};

function GroupBasicInfoSection({
  value,
  onChange,
  minEndsOn,
  onToast,
}: GroupBasicInfoSectionProps) {
  const id = useId();
  const nameId = `${id}-name`;
  const hashtagId = `${id}-hashtag`;
  const descriptionId = `${id}-description`;

  // 画像を読み込んでプレビュー用の dataURL にする（元HTML onImage）。
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // 同じファイルを選び直しても change が発火するよう、選択状態は毎回空にする。
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      onToast("画像ファイルを選んでください");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange({ imageDataUrl: reader.result });
      }
    };
    reader.onerror = () => onToast("画像を読み込めませんでした");
    reader.readAsDataURL(file);
  };

  return (
    <GroupCreateSection
      overHero
      icon={<SectionIcon name="info" />}
      title="基本情報"
    >
      {/* グループの名前 */}
      <div className="flex min-w-0 flex-col gap-[7px]">
        <label htmlFor={nameId} className={labelClass}>
          グループの名前
          <RequiredBadge />
          <CountInline value={value.name} max={NAME_MAX} />
        </label>
        <input
          id={nameId}
          type="text"
          maxLength={NAME_MAX}
          placeholder="例：熱中③ MU、卒業制作プロジェクトA"
          value={value.name}
          onChange={(e) => onChange({ name: e.target.value })}
          className={`${inputClass} h-[44px] px-[14px]`}
        />
      </div>

      {/* ハッシュタグに表示する名前 */}
      <div className="flex min-w-0 flex-col gap-[7px]">
        <label htmlFor={hashtagId} className={labelClass}>
          ハッシュタグに表示する名前
          <RequiredBadge />
          <HintInline>
            お知らせ・やること・グループ一覧のタグとして表示されます
          </HintInline>
          <CountInline value={value.hashtag} max={HASHTAG_MAX} />
        </label>
        <input
          id={hashtagId}
          type="text"
          maxLength={HASHTAG_MAX}
          placeholder="例：MU、夏のDX"
          value={value.hashtag}
          onChange={(e) => onChange({ hashtag: e.target.value })}
          className={`${inputClass} h-[44px] max-w-[360px] px-[14px]`}
        />
      </div>

      {/* グループの説明 */}
      <div className="flex min-w-0 flex-col gap-[7px]">
        <label htmlFor={descriptionId} className={labelClass}>
          グループの説明
          <RequiredBadge />
          <CountInline value={value.description} max={DESCRIPTION_MAX} />
        </label>
        <textarea
          id={descriptionId}
          maxLength={DESCRIPTION_MAX}
          placeholder="このグループが何のためのものか、簡単に説明してください"
          value={value.description}
          onChange={(e) => onChange({ description: e.target.value })}
          className={`${inputClass} block min-h-[88px] resize-y px-[14px] py-[11px] leading-[1.7]`}
        />
      </div>

      {/* グループの色（元: .color-opts / .color-opt） */}
      <div
        role="radiogroup"
        aria-label="グループの色"
        className="flex min-w-0 flex-col gap-[7px]"
      >
        <div className={labelClass}>
          グループの色
          <RequiredBadge />
          <HintInline>グループ一覧・詳細・タグの色になります</HintInline>
        </div>
        {/* 元: .color-opts { flex / wrap / gap:10px } */}
        <div className="flex flex-wrap gap-[10px]">
          {COLOR_OPTIONS.map((opt) => (
            <label
              key={opt.category}
              className="group relative inline-flex cursor-pointer"
            >
              <input
                type="radio"
                name={`${id}-color`}
                value={opt.category}
                checked={value.category === opt.category}
                onChange={() => onChange({ category: opt.category })}
                className="peer absolute size-0 opacity-0"
              />
              {/* 元: .color-opt span { inline-flex / items-center / gap:10px / padding:9px 16px / radius:12px /
                      border:1px solid #E3EDF4 / bg:#fff / 14px / 700 / #334155 }
                     :hover span { border:#BFE7FA }
                     :checked + span { border:#1683D8 / bg:#E3F3FD / #1683D8 / shadow:0 0 0 3px rgba(22,131,216,.10) }
                     :focus-visible + span { outline:2px solid #1683D8 / offset:2px } */}
              <span
                className={`inline-flex items-center gap-[10px] rounded-[12px] border border-solid px-[16px] py-[9px] text-[14px] leading-[normal] font-bold peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#1683D8] peer-focus-visible:outline-solid ${
                  value.category === opt.category
                    ? "border-[#1683D8] bg-[#E3F3FD] text-[#1683D8] shadow-[0_0_0_3px_rgba(22,131,216,0.10)]"
                    : "border-[#E3EDF4] bg-[#FFFFFF] text-[#334155] group-hover:border-[#BFE7FA]"
                }`}
              >
                {/* 元: .color-opt span i { 18px / 円 / border:2px solid（文字色） / bg:薄い色 } */}
                <i
                  aria-hidden="true"
                  className="inline-block size-[18px] rounded-full border-2 border-solid"
                  style={{ background: opt.tint, borderColor: opt.fg }}
                />
                {opt.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* グループ一覧に表示する画像 */}
      <div className="flex min-w-0 flex-col gap-[7px]">
        <div className={labelClass}>
          グループ一覧に表示する画像
          <OptionalBadge />
          <HintInline>
            カードの上部に表示されます。選ばない場合はグループの色の背景になります
          </HintInline>
        </div>
        {/* 元: .img-up { flex / items-center / gap:16px / wrap } */}
        <div className="flex flex-wrap items-center gap-[16px]">
          {/* 元: .img-prev { 200x112 / radius:12px / border:1.5px dashed #BFE7FA / bg:#F5FAFE /
                  flex-center / overflow:hidden / #718096 / 13px / 600 / shrink-0 } */}
          <div className="flex h-[112px] w-[200px] shrink-0 items-center justify-center overflow-hidden rounded-[12px] border-[1.5px] border-dashed border-[#BFE7FA] bg-[#F5FAFE] text-[13px] font-semibold text-[#718096]">
            {value.imageDataUrl ? (
              // dataURL のプレビューなので next/image は使わない。
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={value.imageDataUrl}
                alt="選んだ画像のプレビュー"
                className="block size-full object-cover"
              />
            ) : (
              <span>画像なし</span>
            )}
          </div>
          {/* 元: .img-btns { flex / items-center / gap:8px / wrap } */}
          <div className="flex flex-wrap items-center gap-[8px]">
            {/* 元: .btn-small.img-pick { inline-flex / items-center / gap:6px / line-height:34px } */}
            <label
              className={`${btnSmallClass} inline-flex items-center gap-[6px] leading-[34px] text-[#1683D8]`}
            >
              <ClipIcon />
              画像を選ぶ
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
            {value.imageDataUrl && (
              <button
                type="button"
                onClick={() => onChange({ imageDataUrl: null })}
                className={`${btnSmallClass} inline-block text-[#718096]`}
              >
                画像を外す
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 公開期間 */}
      <div className="flex min-w-0 flex-col gap-[7px]">
        <div className={labelClass}>
          公開期間
          <RequiredBadge />
          <HintInline>
            作成した時点から公開されます。アーカイブへ移動する日を選んでください
          </HintInline>
        </div>
        {/* 元: .period-row { flex / items-center / gap:10px / wrap / 14.5px / 700 / #17324D } */}
        <div className="flex flex-wrap items-center gap-[10px] text-[14.5px] font-bold text-[#17324D]">
          {/* 元: .period-from { inline-flex / items-center / h:44px / padding:0 14px / radius:12px /
                  bg:#F5FAFE / border:1px solid #E3EDF4 / #718096 } */}
          <span className="inline-flex h-[44px] items-center rounded-[12px] border border-solid border-[#E3EDF4] bg-[#F5FAFE] px-[14px] text-[#718096]">
            作成時点
          </span>
          {/* 元: .sep-to { #AAB7C4 } */}
          <span className="text-[#AAB7C4]">〜</span>
          <input
            type="date"
            aria-label="アーカイブへ移動する日"
            min={minEndsOn}
            value={value.endsOn}
            onChange={(e) => onChange({ endsOn: e.target.value })}
            className={`${inputClass} h-[44px] max-w-[220px] px-[14px]`}
          />
          {/* 元: .period-note { #334155 / 600 } */}
          <span className="font-semibold text-[#334155]">
            にアーカイブへ移動
          </span>
        </div>
      </div>
    </GroupCreateSection>
  );
}

export default GroupBasicInfoSection;
