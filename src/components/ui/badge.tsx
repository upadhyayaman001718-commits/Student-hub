import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-medium tracking-tight transition-colors whitespace-nowrap",
  {
    variants: {
      variant: {
        default:
          "border-white/10 bg-[#131828] text-slate-200",
        primary:
          "border-indigo-500/25 bg-indigo-500/12 text-indigo-300",
        secondary:
          "border-white/8 bg-white/[0.04] text-slate-300",
        emerald:
          "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
        cyan:
          "border-cyan-500/25 bg-cyan-500/10 text-cyan-300",
        amber:
          "border-amber-500/25 bg-amber-500/10 text-amber-300",
        violet:
          "border-violet-500/25 bg-violet-500/12 text-violet-300",
        destructive:
          "border-rose-500/25 bg-rose-500/10 text-rose-300",
        outline:
          "border-white/12 bg-transparent text-slate-300",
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
