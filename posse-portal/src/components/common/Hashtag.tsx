import { GROUP_CATEGORY_COLOR, DM_HASHTAG_COLOR } from "@/lib/constants";
import type { GroupCategory } from "@/types/group";

type HashtagProps = {
  label: string;
  category: GroupCategory | null;
};

function Hashtag({ label, category }: HashtagProps) {
  const color = category ? GROUP_CATEGORY_COLOR[category] : DM_HASHTAG_COLOR;
  return (
    <span
      className="inline-flex w-fit min-w-[92px] shrink-0 items-center justify-center rounded-[6px] px-[6px] py-[2px] text-[12px] font-semibold whitespace-nowrap"
      style={{ background: color.background, color: color.foreground }}
    >
      #{label}
    </span>
  );
}

export default Hashtag;
