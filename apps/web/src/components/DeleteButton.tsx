import { XMarkIcon } from "@heroicons/react/24/outline";

type DeleteButtonProps = {
  onClick: () => void;
  label?: string;
};

export function DeleteButton({ onClick, label = "Delete" }: DeleteButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="text-brand-destructive cursor-pointer rounded-full p-1.5 border border-brand-destructive/20 bg-brand-destructive/5 hover:bg-brand-destructive/10"
    >
      <XMarkIcon className="w-4 h-4" />
    </button>
  );
}
