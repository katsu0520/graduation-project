import { GROUP_CATEGORY_COLOR, DM_HASHTAG_COLOR } from "@/lib/constants";
import type { GroupCategory } from "@/types/group";

type HashtagProps = {
  label: string;
  category: GroupCategory | null;
};

function Hashtag({ label, category }: HashtagProps) {
  const color = category ? GROUP_CATEGORY_COLOR[category] : DM_HASHTAG_COLOR;
  // 背景だけ少し薄く見せる（白と混ぜる）。文字色は視認性のため据え置き。
  const lightBackground = `color-mix(in srgb, ${color.background} 55%, white)`;
  return (
    <span
      className="inline-flex w-fit min-w-[92px] shrink-0 items-center justify-center rounded-[6px] px-[6px] py-[2px] text-[12px] font-semibold whitespace-nowrap"
      style={{ background: lightBackground, color: color.foreground }}
    >
      #{label}
    </span>
  );
}

export default Hashtag;
