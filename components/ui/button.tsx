import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * Tombol bergaya Duolingo: border bawah tebal yang "menghilang" saat ditekan,
 * sehingga tombolnya terasa seperti tombol fisik yang tertekan ke bawah.
 */
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border-b-4 font-bold uppercase tracking-wide whitespace-nowrap transition-all outline-none select-none active:border-b-0 active:translate-y-[4px] focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 disabled:active:border-b-4 disabled:active:translate-y-0 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-lingo-locked-dark/40 bg-white text-lingo-text hover:bg-neutral-100",
        primary:
          "border-lingo-green-dark bg-lingo-green text-white hover:brightness-105",
        primaryOutline:
          "border-b-0 bg-white text-lingo-green hover:bg-neutral-100 active:translate-y-0",
        secondary:
          "border-lingo-blue-dark bg-lingo-blue text-white hover:brightness-105",
        secondaryOutline:
          "border-b-0 bg-white text-lingo-blue hover:bg-neutral-100 active:translate-y-0",
        danger:
          "border-lingo-red-dark bg-lingo-red text-white hover:brightness-105",
        dangerOutline:
          "border-b-0 bg-white text-lingo-red hover:bg-neutral-100 active:translate-y-0",
        super:
          "border-indigo-600 bg-indigo-500 text-white hover:brightness-105",
        superOutline:
          "border-b-0 bg-white text-indigo-500 hover:bg-neutral-100 active:translate-y-0",
        ghost:
          "border-b-0 border-transparent bg-transparent text-lingo-muted hover:bg-neutral-100 active:translate-y-0",
        sidebar:
          "border-b-0 border-transparent bg-transparent text-lingo-text transition-none hover:bg-neutral-100 active:translate-y-0",
        sidebarOutline:
          "border-b-0 border-lingo-blue bg-sky-500/15 text-lingo-blue transition-none hover:bg-sky-500/20 active:translate-y-0",
        locked:
          "border-lingo-locked-dark bg-lingo-locked text-lingo-locked-dark hover:brightness-100",
        // Dipakai oleh komponen shadcn bawaan (tombol close di dialog/sheet).
        outline:
          "border-b-0 border-border bg-background text-lingo-text normal-case hover:bg-muted active:translate-y-0",
      },
      size: {
        default: "h-11 px-4 py-2",
        sm: "h-9 px-3",
        lg: "h-12 px-8",
        icon: "size-10",
        "icon-sm": "size-8 rounded-lg",
        rounded: "rounded-full",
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
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
