// ページ本文の配置用コンテナ。子要素を縦並び・一定余白で並べる外枠。
import type { ReactNode } from "react";

type PageContainerProps = {
    children: ReactNode;
};

function PageContainer({ children }: PageContainerProps) {
    return (
        <div className="flex w-full max-w-[1080px] flex-col px-8 py-8">
        {children}
        </div>
    );
}

export default PageContainer;
