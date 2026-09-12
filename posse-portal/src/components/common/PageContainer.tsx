// ページ本文の配置用コンテナ。子要素を縦並び・一定余白で並べる外枠。
import type { ReactNode } from "react";

type PageContainerProps = {
    children: ReactNode;
};

function PageContainer({ children }: PageContainerProps) {
    return (
        <div className="flex w-full flex-col gap-6 px-10 pt-6 pb-10">
        {children}
        </div>
    );
}

export default PageContainer;
