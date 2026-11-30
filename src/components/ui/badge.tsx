import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#0F2544] text-white",
        gold: "border-transparent bg-[#C9A227]/15 text-[#8A6D14] border-[#C9A227]/40",
        secondary: "border-transparent bg-slate-100 text-slate-800",
        success: "border-emerald-200 bg-emerald-50 text-emerald-800",
        warning: "border-amber-200 bg-amber-50 text-amber-800",
        destructive: "border-red-200 bg-red-50 text-red-800",
        outline: "border-slate-300 text-slate-700 bg-white",
        // Vínculos (Currículos)
        macom: "border-transparent bg-[#0F2544] text-white",
        demolay: "border-transparent bg-[#8B1E24] text-white",
        fdj: "border-transparent bg-[#5B2C6F] text-white",
        comunidade: "border-transparent bg-[#0F766E] text-white",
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
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
