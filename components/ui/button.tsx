import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-200 ease-in-out disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "shadow-sm bg-black text-white hover:bg-black/90 active:bg-black/95 dark:bg-white dark:text-black dark:hover:bg-white/90 dark:active:bg-white/95 focus-visible:ring-ring focus-visible:ring-offset-background",
        destructive:
          "shadow-sm bg-destructive text-primary-foreground hover:bg-destructive/90 active:bg-destructive/95 focus-visible:ring-ring focus-visible:ring-offset-background",
        outline:
          "border-2 border-border bg-background text-foreground shadow-sm hover:bg-accent/30 hover:text-accent-foreground active:bg-accent/80 focus-visible:ring-ring focus-visible:ring-offset-background",
        secondary:
          "shadow-sm bg-secondary text-secondary-foreground hover:bg-secondary/80 active:bg-secondary/90 focus-visible:ring-ring focus-visible:ring-offset-background",
        ghost:
          "text-foreground hover:bg-accent hover:text-accent-foreground active:bg-accent/80 focus-visible:ring-ring focus-visible:ring-offset-background",
        link:
          "text-primary underline-offset-4 hover:underline hover:text-primary/80 active:text-primary/90 focus-visible:ring-ring focus-visible:ring-offset-background",
        muted:
          "shadow-sm bg-muted text-muted-foreground hover:bg-muted/80 active:bg-muted/90 focus-visible:ring-ring focus-visible:ring-offset-background",
      },
      size: {
        xs: "h-7 px-2.5 text-xs gap-1 has-[>svg]:px-2",
        sm: "h-8 px-3 gap-1.5 has-[>svg]:px-2.5",
        default: "m-4 h-10 px-4 py-2 has-[>svg]:px-3",
        lg: "h-11 px-6 text-base has-[>svg]:px-4",
        xl: "h-12 px-8 text-base has-[>svg]:px-6",
        icon: "size-10",
        "icon-sm": "size-8",
        "icon-xs": "size-7",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)


export type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    loading?: boolean
  }

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(
        buttonVariants({ variant, size }),
        loading && "cursor-not-allowed opacity-75",
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {children}
    </Comp>
  )
}

export { Button, buttonVariants }