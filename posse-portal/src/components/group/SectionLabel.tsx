// セクション見出し（例: 「定例グループ」＋説明）。
type SectionLabelProps = {
    title: string;
    desc?: string;
};

function SectionLabel({ title, desc }: SectionLabelProps) {
    return (
        <div className="mb-3.5 flex items-baseline gap-2">
            <h2 className="text-[15px] font-bold text-[#2b2b2b]">{title}</h2>
            {desc && <span className="text-[12.5px] text-gray-400">{desc}</span>}
        </div>
    );
}

export default SectionLabel;
