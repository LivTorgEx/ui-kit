import type { ReactNode } from "react";
import type { MascotTargetBehaviour } from "../engine/types";
import { mascotTargetVariants } from "./demoVariants";
import { useDemoTarget } from "./useDemoTarget";

export interface MascotTargetProps extends MascotTargetBehaviour {
  /** Id the commands use (`press("buy")`). */
  id: string;
  children: ReactNode;
  layout?: "block" | "inline";
}

/** Registers its children's box with the mascot. */
export function MascotTarget({
  id,
  children,
  layout = "block",
  onPress,
  draggable,
  onDragEnd,
  secret,
}: MascotTargetProps) {
  const ref = useDemoTarget(id, { onPress, draggable, onDragEnd, secret });
  return (
    <div ref={ref} className={mascotTargetVariants({ layout })} data-mascot-target={id}>
      {children}
    </div>
  );
}
