import type { InputHTMLAttributes } from "react";

const baseClassName =
  "border border-brand-border rounded-lg h-[50px] px-4 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue w-full";

const baseLabelClassName =
  "font-(--font-mono) text-xs text-brand-teal uppercase tracking-wide block mb-1";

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
        <label className={labelClassName ?? baseLabelClassName}>{label}</label>
      )}
      <input className={className ?? baseClassName} {...props} />
    </div>
  );
}
