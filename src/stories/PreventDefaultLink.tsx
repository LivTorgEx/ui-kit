import type { MouseEvent } from "react";
import type { LinkComponentProps } from "../hooks/useLinkComponent";

/** Story-only link component for `LinkProvider`: renders an anchor that never navigates. */
export function PreventDefaultLink({ onClick, ...props }: LinkComponentProps) {
  return (
    <a
      {...props}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();
        onClick?.(event);
      }}
    />
  );
}
