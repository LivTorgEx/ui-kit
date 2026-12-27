import { useEffect, useRef } from "react";
import { usePickerOpen } from "../PickerParts/usePickerOpen";

/**
 * The picker's open state: controlled by `open` when it is given, else kept inside. A static
 * picker is closed; a controlled picker that turns static while open asks to close once
 * (`onOpenChange(false)`), and an uncontrolled one reports its close as well.
 */
export function useSymbolPickerOpen(
  isStatic: boolean,
  open: boolean | undefined,
  onOpenChange: ((open: boolean) => void) | undefined,
): [boolean, (open: boolean) => void] {
  const controlled = open !== undefined;
  const [ownOpen, setOwnOpen] = usePickerOpen(
    isStatic || controlled,
    controlled ? undefined : onOpenChange,
  );
  const shown = controlled ? open && !isStatic : ownOpen;

  const staticWhileOpen = controlled && isStatic && open;
  const reportedStatic = useRef(false);
  useEffect(() => {
    if (reportedStatic.current === staticWhileOpen) return;
    reportedStatic.current = staticWhileOpen;
    if (staticWhileOpen) onOpenChange?.(false);
  }, [staticWhileOpen, onOpenChange]);

  const setOpen = (next: boolean) => {
    if (!controlled) {
      setOwnOpen(next);
      return;
    }
    if (next !== shown) onOpenChange?.(next);
  };

  return [shown, setOpen];
}
