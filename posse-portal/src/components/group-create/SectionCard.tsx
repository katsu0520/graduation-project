import type { ReactNode } from "react";

type SectionCardProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

function SectionCard({ title, description, children }: SectionCardProps) {
  return (
    <section className="flex flex-col gap-5 rounded-xl border border-[#e5e8ea] bg-white p-6">
      <h2 className="border-l-4 border-[#0071bc] pl-3 text-lg font-bold text-[#2b2b2b]">
        {title}
      </h2>
      {description && (
        <p className="-mt-3 text-[13px] text-[#8a8a8a]">{description}</p>
      )}
      {children}
    </section>
  );
}

export default SectionCard;
