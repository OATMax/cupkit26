import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-extrabold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-kit-red text-white hover:bg-kit-deep",
        gold: "bg-gold text-ink hover:bg-gold-deep",
        pitch: "bg-pitch text-white hover:bg-pitch-deep",
        ghost: "border border-paper/25 text-paper hover:border-paper/70",
        outline: "border border-gold text-gold hover:bg-gold hover:text-ink",
      },
      size: {
        sm: "rounded-pill px-4 py-2 text-xs",
        md: "rounded-pill px-6 py-3 text-sm",
        lg: "rounded-pill px-8 py-4 text-sm",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
);
Button.displayName = "Button";

export { buttonVariants };
