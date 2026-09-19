import type { ReactNode } from "react";

type TaskPageContainerProps = {
  children: ReactNode;
};

function TaskPageContainer({ children }: TaskPageContainerProps) {
  return (
    <div className="flex w-full flex-col gap-6 px-10 pt-6 pb-10">
      {children}
    </div>
  );
}

export default TaskPageContainer;
