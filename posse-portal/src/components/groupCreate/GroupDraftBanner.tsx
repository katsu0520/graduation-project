// 保存された下書きの案内（元HTML #draft-banner / initDraft）。
//
// 元HTML:
//   .draft-banner { relative / z-index:1 / flex / items-center / gap:12px / wrap / bg:#fff / border:1px solid #BFE7FA /
//                   radius:14px / padding:12px 16px / shadow:0 6px 22px rgba(191,231,250,.9) / 14px / 600 / #17324D }
//   .draft-banner svg { 18px / #1683D8 / shrink-0 }
//   .grow { flex:1 / min-w:200px }  .draft-note { 12.5px / #718096 }
//   .btn-small { h:34px / border:1px solid #E3EDF4 / bg:#fff / radius:9px / padding:0 13px / 700 / 13px / #1683D8 }
//              :hover { bg:#E3F3FD / border:#BFE7FA }  .gray { #718096 }

import { draftStamp } from "@/lib/groupDraftStorage";

const btnSmallClass =
  "h-[34px] cursor-pointer rounded-[9px] border border-solid border-[#E3EDF4] bg-[#FFFFFF] px-[13px] text-[13px] leading-[normal] font-bold hover:border-[#BFE7FA] hover:bg-[#E3F3FD]";

type GroupDraftBannerProps = {
  savedAt: string;
  // 下書きのグループ名（空なら出さない）。
  name: string;
  onRestore: () => void;
  onDiscard: () => void;
};

function GroupDraftBanner({
  savedAt,
  name,
  onRestore,
  onDiscard,
}: GroupDraftBannerProps) {
  return (
    <div className="relative z-[1] flex flex-wrap items-center gap-[12px] rounded-[14px] border border-solid border-[#BFE7FA] bg-[#FFFFFF] px-[16px] py-[12px] text-[14px] font-semibold text-[#17324D] shadow-[0_6px_22px_rgba(191,231,250,0.9)]">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="size-[18px] shrink-0 text-[#1683D8]"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4" />
        <path d="M12 8h.01" />
      </svg>
      <span className="min-w-[200px] flex-1">
        保存された下書きがあります
        <span className="text-[12.5px] text-[#718096]">
          （{draftStamp(savedAt)} 保存{name ? `・${name}` : ""}）
        </span>
      </span>
      <button
        type="button"
        onClick={onRestore}
        className={`${btnSmallClass} text-[#1683D8]`}
      >
        続きから入力する
      </button>
      <button
        type="button"
        onClick={onDiscard}
        className={`${btnSmallClass} text-[#718096]`}
      >
        破棄する
      </button>
    </div>
  );
}

export default GroupDraftBanner;
