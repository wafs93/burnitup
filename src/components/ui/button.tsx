import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/btn relative inline-flex items-center justify-center gap-2.5 whitespace-nowrap font-sans font-bold uppercase tracking-[0.14em] transition-all duration-300 ease-out-expo disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-on-primary hover:bg-primary-hover hover:shadow-[0_10px_40px_-12px_var(--brand-glow)]",
        outline: "border border-ink/30 text-ink hover:border-ink hover:bg-ink hover:text-paper",
        ghost: "text-ink hover:text-primary",
        light: "bg-ink text-paper hover:bg-ink/85",
        subtle: "bg-ink/5 text-ink hover:bg-ink/10 border border-ink/10",
        danger: "bg-transparent border border-primary/50 text-primary hover:bg-primary hover:text-on-primary",
      },
      size: {
        sm: "h-9 px-4 text-[0.68rem]",
        md: "h-12 px-6 text-[0.72rem]",
        lg: "h-14 px-8 text-xs",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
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
