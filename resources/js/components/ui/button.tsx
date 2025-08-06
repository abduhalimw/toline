import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-[color,box-shadow] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-white shadow-xs hover:bg-primary/90",
        destructive:
          "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40",
        outline:
          "border border-input bg-background shadow-xs hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        blue: "bg-blue-500 text-white shadow-xs hover:bg-blue-600",
        white: "bg-white text-black shadow-xs hover:bg-gray-100",
        black: "bg-black text-white shadow-xs hover:bg-gray-800",
        red: "bg-red-500 text-white shadow-xs hover:bg-red-600",
        green: "bg-green-500 text-white shadow-xs hover:bg-green-600",
        yellow: "bg-yellow-500 text-white shadow-xs hover:bg-yellow-600",
        purple: "bg-purple-500 text-white shadow-xs hover:bg-purple-600",
        orange: "bg-orange-500 text-white shadow-xs hover:bg-orange-600",
        pink: "bg-pink-500 text-white shadow-xs hover:bg-pink-600",
        brown: "bg-brown-500 text-white shadow-xs hover:bg-brown-600",
        rose: "bg-rose-500 text-white shadow-xs hover:bg-rose-600",
        sky: "bg-sky-500 text-white shadow-xs hover:bg-sky-600",
        slate: "bg-slate-500 text-white shadow-xs hover:bg-slate-600",
        teal: "bg-teal-500 text-white shadow-xs hover:bg-teal-600",
        violet: "bg-violet-500 text-white shadow-xs hover:bg-violet-600",
        zinc: "bg-zinc-500 text-white shadow-xs hover:bg-zinc-600",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
