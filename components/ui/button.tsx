import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex select-none items-center justify-center whitespace-nowrap rounded-lg font-sans font-semibold",
    "transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.98]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "disabled:pointer-events-none disabled:opacity-50",
  ].join(" "),
  {
    variants: {
      variant: {
        primary: "bg-primary text-foreground hover:bg-primary-hover",
        ghost: "border border-foreground/20 bg-transparent text-foreground hover:border-foreground/50 hover:bg-card",
        outline: "border border-foreground/20 bg-transparent text-foreground hover:border-foreground/50 hover:bg-card",
        warm: "border border-border bg-card text-foreground hover:border-foreground/40",
        link: "text-primary-ink underline-offset-4 hover:underline",
      },
      size: {
        xs: "h-8 gap-1.5 px-3 text-xs",
        sm: "h-9 gap-2 px-4 text-sm",
        md: "h-11 gap-2 px-5 text-sm",
        lg: "h-12 gap-2.5 px-6 text-base",
        xl: "h-14 gap-3 px-8 text-lg",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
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
