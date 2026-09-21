"use client";

type TaskFieldProps = {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
};

function TaskField({ label, placeholder, value, onChange }: TaskFieldProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label className="text-[13px] font-semibold text-[#8a8a8a]">{label}</label>
      <input
        type="text"
        className="h-[42px] w-full rounded-md border border-[#e5e8ea] bg-[#f7f9fa] px-3.5 text-base text-[#2b2b2b] placeholder:text-[#8a8a8a] outline-none focus:border-[#0071bc]"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export default TaskField;
