// ホーム画面上部の重要なお知らせバナー。message が無ければ非表示。
type UrgentBannerProps = {
  message?: string;
};

function UrgentBanner({ message }: UrgentBannerProps) {
    if (!message) return null;

    return (
        <div className="flex items-stretch overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        {/* 左端のアクセントバー */}
        <div className="w-1.5 shrink-0 bg-[#0071bc]" />

        <div className="flex flex-1 items-center gap-4 px-4 py-5.5">
            <span className="shrink-0 text-lg" aria-hidden="true">
            ⚠️
            </span>
            <p className="text-md leading-snug font-semibold text-[#00558d]">
            {message}
            </p>
        </div>
        </div>
    );
}

export default UrgentBanner;
