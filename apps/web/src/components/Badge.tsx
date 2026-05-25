type BadgeVariant =
  | 'available'
  | 'unavailable'
  | 'preferred'
  | 'on_leave'
  | 'draft'
  | 'published'
  | 'over_hours'
  | 'assigned'
  | 'pending'
  | 'approved'
  | 'rejected';

type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  variant: BadgeVariant;
  label: string;
  size?: BadgeSize;
}

const variantClasses: Record<BadgeVariant, string> = {
  available: 'bg-green-100 text-green-800 border-green-200',
  unavailable: 'bg-red-100 text-red-800 border-red-200',
  preferred: 'bg-blue-100 text-blue-800 border-blue-200',
  on_leave: 'bg-orange-100 text-orange-800 border-orange-200',
  draft: 'bg-amber-100 text-amber-800 border-amber-200',
  published: 'bg-green-100 text-green-800 border-green-200',
  over_hours: 'bg-red-100 text-red-800 border-red-200',
  assigned: 'bg-teal-100 text-teal-800 border-teal-200',
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  approved: 'bg-green-100 text-green-800 border-green-200',
  rejected: 'bg-red-100 text-red-800 border-red-200',
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'px-1.5 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
};

export function Badge({ variant, label, size = 'md' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border ${variantClasses[variant]} ${sizeClasses[size]}`}
    >
      {label}
    </span>
  );
}
