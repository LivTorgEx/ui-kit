import { useEffect, useRef, useState } from "react";

/**
 * The popover's open state. A picker that turns static closes (its panel, with the search,
 * unmounts); `onOpenChange` hears every change.
 */
export function usePickerOpen(
  isStatic: boolean,
  onOpenChange: ((open: boolean) => void) | undefined,
): [boolean, (open: boolean) => void] {
  const [open, setOpen] = useState(false);
  if (isStatic && open) setOpen(false);
  const reportedOpen = useRef(open);
  useEffect(() => {
    if (reportedOpen.current === open) return;
    reportedOpen.current = open;
    onOpenChange?.(open);
  }, [open, onOpenChange]);
  return [open, setOpen];
}
