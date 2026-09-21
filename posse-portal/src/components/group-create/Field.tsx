"use client";

type FieldProps = {
  label: string;
  required?: boolean;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  textarea?: boolean;
};

const inputClass =
  "w-full rounded-md border border-[#e5e8ea] bg-[#f7f9fa] px-3.5 text-base text-[#2b2b2b] placeholder:text-[#8a8a8a] outline-none focus:border-[#0071bc]";

function Field({
  label,
  required = false,
  placeholder,
  value,
  onChange,
  textarea = false,
}: FieldProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      <label className="text-[15px] font-semibold text-[#2b2b2b]">
        {label}
        {required && (
          <span className="ml-1 text-[13px] font-bold text-[#ff5c5c]">必須</span>
        )}
      </label>
      {textarea ? (
        <textarea
          className={`${inputClass} min-h-[100px] resize-y py-2.5 leading-relaxed`}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          type="text"
          className={`${inputClass} h-[42px]`}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

export default Field;
