import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-tight transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#0B1220] text-white",
        secondary: "border-stone-200 bg-stone-100 text-stone-700",
        outline: "border-stone-200 bg-white text-stone-700",
        verified: "border-emerald-200/80 bg-emerald-50/80 text-[#065F46]",
        compliant: "border-blue-200/80 bg-blue-50/70 text-[#1E3A8A]",
        warning: "border-amber-200/90 bg-amber-50/80 text-amber-900",
        destructive: "border-red-200/90 bg-red-50/80 text-red-800",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
