import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-3xl border border-transparent font-semibold whitespace-nowrap transition-all select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-[var(--grey-100)] text-[var(--grey-700)]",
        accent:
          "bg-[var(--mylink-accent-weak,var(--blue-50))] text-[var(--mylink-accent,var(--blue-500))]",
        outline:
          "border-[var(--grey-200)] bg-[var(--white)] text-[var(--grey-700)]",
        secondary: "bg-secondary text-secondary-foreground",
        destructive:
          "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40",
      },
      size: {
        sm: "px-2.5 py-1 text-[11px]",
        md: "px-3 py-1 text-[12px]",
        lg: "px-3 py-1 text-[13px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  },
);

export interface BadgeProps
  extends React.ComponentProps<"span">,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
