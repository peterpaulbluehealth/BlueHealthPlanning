import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";

type CardProps<T extends ElementType = "div"> = {
  as?: T;
  children: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children" | "className">;

export function Card<T extends ElementType = "div">({
  as,
  children,
  className = "",
  ...props
}: CardProps<T>) {
  const Component = as ?? "div";
  return (
    <Component
      className={`bg-brand-card rounded-2xl ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}

type CardHeaderProps = {
  title: string;
};

export function CardHeader({ title }: CardHeaderProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="size-2 rounded-full bg-brand-blue shrink-0" />
      <h2 className="font-(--font-display) text-xl text-brand-muted-fg">
        {title}
      </h2>
    </div>
  );
}
