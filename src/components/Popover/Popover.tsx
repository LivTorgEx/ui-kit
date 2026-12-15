"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";

import { PortalContainerContext } from "../../context/PortalContainerContext";
import { cn } from "../../utils/cn";

export const Popover: typeof PopoverPrimitive.Root = PopoverPrimitive.Root;
export const PopoverTrigger: typeof PopoverPrimitive.Trigger = PopoverPrimitive.Trigger;
export const PopoverAnchor: typeof PopoverPrimitive.Anchor = PopoverPrimitive.Anchor;

export type PopoverContentProps = React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>;

export const PopoverContent: React.ForwardRefExoticComponent<
  PopoverContentProps & React.RefAttributes<React.ElementRef<typeof PopoverPrimitive.Content>>
> = React.forwardRef<React.ElementRef<typeof PopoverPrimitive.Content>, PopoverContentProps>(
  ({ className, align = "start", sideOffset = 4, ...props }, ref) => {
    // Inside a modal `Dialog` the content renders in the dialog, above it and not inert.
    const container = React.useContext(PortalContainerContext);
    return (
      <PopoverPrimitive.Portal container={container}>
        <PopoverPrimitive.Content
          ref={ref}
          align={align}
          sideOffset={sideOffset}
          className={cn(
            "z-50 w-72 rounded-xl border border-gray-200 bg-white p-1 text-gray-900 shadow-lg outline-none",
            "dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100",
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
            className,
          )}
          {...props}
        />
      </PopoverPrimitive.Portal>
    );
  },
);
PopoverContent.displayName = "PopoverContent";
