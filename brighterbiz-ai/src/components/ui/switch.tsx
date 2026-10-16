"use client"

import * as React from "react"
import * as SwitchPrimitive from "@radix-ui/react-switch"

import { cn } from "@/lib/utils"

function Switch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-transparent px-0.5 transition-colors duration-160",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-zinc-950",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "data-[state=checked]:bg-zinc-950 data-[state=unchecked]:bg-zinc-300",
        "dark:data-[state=checked]:bg-zinc-100 dark:data-[state=unchecked]:bg-zinc-600",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block size-4 rounded-full bg-white shadow-sm ring-0 transition-transform duration-160",
          "data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0",
          "dark:bg-zinc-950"
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
