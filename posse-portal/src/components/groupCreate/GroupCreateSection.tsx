// グループ作成・フォルダ管理ページのカード枠（元HTML .card-section / .section-title / .section-sub）。
// 後続Issueで各カードの中身（フォーム・ツリーなど）を children として入れる。
//
// 元HTML（後勝ちの上書き適用後の最終値）:
//   .card-section { bg:#FFFFFF / border:1px solid #E3EDF4 / radius:16px /
//                   shadow:0 6px 22px rgba(191,231,250,.9) / padding:22px /
//                   flex-col / gap:20px / min-w:0 / overflow:hidden }
//   .card-section.over-hero { relative / z-index:1 / bg:rgba(255,255,255,.9) / backdrop-blur:8px }
//   .section-title { flex / items-center / gap:8px / 17px / 800 / #17324D }
//   .section-sub   { 13.5px / #718096 / line-height:1.7 / margin-top:-10px }

import type { ReactNode } from "react";

type GroupCreateSectionProps = {
  icon: ReactNode;
  title: string;
  // 見出し横に並べる補足（「任意」チップなど）。
  titleExtra?: ReactNode;
  description?: string;
  // 先頭カード用（元: .card-section.over-hero）。ヒーロー背景の上に半透明で重ねる。
  overHero?: boolean;
  children?: ReactNode;
};

function GroupCreateSection({
  icon,
  title,
  titleExtra,
  description,
  overHero = false,
  children,
}: GroupCreateSectionProps) {
  return (
    <section
      className={`flex min-w-0 flex-col gap-[20px] overflow-hidden rounded-[16px] border border-solid border-[#E3EDF4] p-[22px] shadow-[0_6px_22px_rgba(191,231,250,0.9)] ${
        overHero
          ? "relative z-[1] bg-[rgba(255,255,255,0.9)] backdrop-blur-[8px]"
          : "bg-[#FFFFFF]"
      }`}
    >
      <div className="flex items-center gap-[8px] text-[17px] leading-[normal] font-extrabold text-[#17324D]">
        {icon}
        {title}
        {titleExtra}
      </div>
      {description && (
        <p className="-mt-[10px] text-[13.5px] leading-[1.7] text-[#718096]">
          {description}
        </p>
      )}
      {children}
    </section>
  );
}

export default GroupCreateSection;
