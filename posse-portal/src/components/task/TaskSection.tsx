import type { ReactNode } from "react";

type TaskSectionProps = {
  children: ReactNode;
};

function TaskSection({ children }: TaskSectionProps) {
  return (
    <section className="flex w-full flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      {children}
    </section>
  );
}

export default TaskSection;
