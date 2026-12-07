import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/btn relative inline-flex items-center justify-center gap-2.5 whitespace-nowrap font-sans font-bold uppercase tracking-[0.14em] transition-all duration-300 ease-out-expo disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        fire: "bg-fire text-white hover:bg-ember shadow-[0_0_0_0_rgba(232,35,26,0.5)] hover:shadow-[0_10px_40px_-10px_rgba(232,35,26,0.7)]",
        outline: "border border-bone/30 text-bone hover:border-bone hover:bg-bone hover:text-ink",
        ghost: "text-bone hover:text-fire",
        light: "bg-bone text-ink hover:bg-white",
        subtle: "bg-white/5 text-bone hover:bg-white/10 border border-white/10",
        danger: "bg-transparent border border-fire/50 text-fire hover:bg-fire hover:text-white",
      },
      size: {
        sm: "h-9 px-4 text-[0.68rem]",
        md: "h-12 px-6 text-[0.72rem]",
        lg: "h-14 px-8 text-xs",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "fire", size: "md" },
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
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
