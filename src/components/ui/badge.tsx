import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-[3px] border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default: "border-[#0F2544] bg-[#0F2544] text-white",
        gold: "border-[#C9A227] bg-[#FDF8E7] text-[#785B0A]",
        secondary: "border-slate-300 bg-[#EEF2F6] text-[#0F2544]",
        success: "border-emerald-700/30 bg-emerald-50 text-emerald-900",
        warning: "border-amber-700/30 bg-amber-50 text-amber-900",
        destructive: "border-red-700/30 bg-red-50 text-red-900",
        outline: "border-slate-300 text-slate-700 bg-white",
        // Vínculos Institucionais (Currículos)
        macom: "border-[#0F2544] bg-[#0F2544] text-white",
        demolay: "border-[#8B1E24] bg-[#8B1E24] text-white",
        fdj: "border-[#5B2C6F] bg-[#5B2C6F] text-white",
        comunidade: "border-[#0F766E] bg-[#0F766E] text-white",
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
