import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  `
    inline-flex items-center justify-center gap-2
    font-medium
    transition-[transform,opacity,background-color,color,box-shadow,border-color] duration-160
    ease-[cubic-bezier(0.23,1,0.32,1)]
    focus-visible:outline-none
    focus-visible:ring-4
    disabled:pointer-events-none
    disabled:opacity-50
    whitespace-nowrap
    cursor-pointer
    [&_svg]:pointer-events-none
    [&_svg]:shrink-0
    active:scale-[0.97]
  `,
  {
    variants: {
      variant: {
        primary: `
          bg-zinc-950 text-white
          dark:bg-zinc-100 dark:text-zinc-950
          hover:bg-zinc-800 dark:hover:bg-white
          focus-visible:ring-zinc-500/30
        `,
        secondary: `
          bg-tertiary text-primary
          border border-primary
          hover:bg-hover
          focus-visible:ring-zinc-500/20
        `,
        ghost: `
          text-secondary
          hover:bg-hover hover:text-primary
          focus-visible:ring-zinc-500/20
        `,
        destructive: `
          bg-red-600 text-white
          hover:bg-red-700
          focus-visible:ring-red-500/40
        `,
        outline: `
          border border-primary
          bg-transparent text-primary
          hover:bg-tertiary
          focus-visible:ring-zinc-500/20
        `,
        link: `
          text-accent
          hover:underline
          focus-visible:ring-accent/30
          active:scale-100
        `,
      },
      size: {
        sm: 'h-9 px-3 text-sm rounded-lg',
        md: 'h-10 px-4 text-sm rounded-lg',
        lg: 'h-11 px-6 text-base rounded-lg',
        xl: 'h-12 px-8 text-base rounded-lg',
        icon: 'h-10 w-10 rounded-lg',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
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
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
