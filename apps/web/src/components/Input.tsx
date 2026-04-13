import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  labelClassName?: string;
};

export function Input({
  label,
  labelClassName,
  className,
  ...props
}: InputProps) {
  return (
    <div>
      {label && (
        <label
          className={
            labelClassName ??
            "font-(--font-mono) text-xs text-brand-teal uppercase tracking-wide block mb-1"
          }
        >
          {label}
        </label>
      )}
      <input
        className={
          className ??
          "border border-brand-border rounded-lg h-[50px] px-4 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue w-full"
        }
        {...props}
      />
    </div>
  );
}
