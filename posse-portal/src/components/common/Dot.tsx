// 未読・未提出などを示す赤い丸マーカー（共通部品）。
// 複数画面（ホームのお知らせ/タスク、タスク一覧）で共有する。

type DotProps = {
    // ドットを表示するか（未読/未提出のときだけ true にする想定）
    show?: boolean;
    // 外側の固定幅コンテナの Tailwind 幅クラス（列幅そろえ用）。
    // 指定しない場合はドットのみを描画する。
    wrapperClassName?: string;
};

function Dot({ show = true, wrapperClassName }: DotProps) {
    const dot = show ? (
        <span className="size-1.5 rounded-full bg-[#ff5c5c]" />
    ) : null;

    if (!wrapperClassName) return dot;

    return (
        <span
            className={`flex shrink-0 items-center justify-center ${wrapperClassName}`}
        >
            {dot}
        </span>
    );
}

export default Dot;
