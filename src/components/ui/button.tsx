import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[4px] text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-[#0F2544] text-white hover:bg-[#193B68] border border-[#0F2544]",
        gold: "bg-[#C9A227] text-[#09172B] hover:bg-[#B8921F] border border-[#B8921F]",
        whatsapp: "bg-[#15803D] text-white hover:bg-[#166534] border border-[#15803D]",
        instagram: "bg-[#9D174D] text-white hover:bg-[#831843] border border-[#9D174D]",
        destructive: "bg-[#B91C1C] text-white hover:bg-[#991B1B] border border-[#B91C1C]",
        outline: "border border-[#0F2544]/35 bg-white text-[#0F2544] hover:bg-[#EEF2F6]",
        secondary: "bg-[#E8EEF5] text-[#0F2544] hover:bg-[#DCE5F0] border border-[#CBD5E1]",
        ghost: "text-[#0F2544] hover:bg-[#E8EEF5]",
        link: "text-[#0F2544] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-[3px] px-3 text-xs",
        lg: "h-11 rounded-[4px] px-5 text-sm",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
