import type { ReactNode } from "react";

type GroupPageContainerProps = {
  children: ReactNode;
};

function GroupPageContainer({ children }: GroupPageContainerProps) {
  return <div className="w-full max-w-[1080px] p-8">{children}</div>;
}

export default GroupPageContainer;
