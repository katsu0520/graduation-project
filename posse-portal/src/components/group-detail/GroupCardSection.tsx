import type { ReactNode } from "react";

type GroupCardSectionProps = {
  title: string;
  children: ReactNode;
};

function GroupCardSection({ title, children }: GroupCardSectionProps) {
  return (
    <section className="flex w-full flex-col gap-4 rounded-xl border border-[#e5e8ea] bg-white p-5">
      <h2 className="border-l-4 border-[#0071bc] pl-3 text-lg font-bold text-[#2b2b2b]">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default GroupCardSection;
