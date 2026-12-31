"use client";

import {
  use,
  useCallback,
  useRef,
  useSyncExternalStore,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { cn } from "../utils/cn";
import { Badge } from "../components/Badge/Badge";
import { buttonVariants } from "../components/Button/buttonVariants";
import type { ContextMenuPoint } from "../components/ContextMenu/ContextMenu";
import { TradingDroneIcon } from "./drone/TradingDroneIcon";
import { MascotContext } from "./MascotContext";
import type { MascotBadge } from "./engine/types";
import type { MascotUiSnapshot } from "./engine/uiStore";
import { mascotHomeBadgeVariants, mascotHomeVariants } from "./mascotVariants";

export interface MascotHomeProps {
  size: "rail" | "phone";
  /** The count over the button; `attention` (a confirm waits) shows it in the alert tone. */
  badge: MascotBadge | null;
  /** The button's name, for example "Assistant, 2 new". */
  ariaLabel: string;
  /** Always show the static icon (for example while the drone is hidden). */
  showIcon: boolean;
  /** The assistant surface this button opens is open. */
  expanded: boolean;
  /** Id of that surface, once it is in the page. */
  controls?: string;
  onActivate: () => void;
  /** Right-click, Shift+F10 or the ContextMenu key: open the menu at `point`. */
  onMenu: (point: ContextMenuPoint) => void;
}

/** A keyboard menu request fires its own `contextmenu` right after; it opens nothing more, ms. */
const KEY_MENU_ECHO_MS = 800;

const NO_SNAPSHOT: MascotUiSnapshot = {
  mode: "home",
  bubble: null,
  drawn: false,
  atHome: false,
  renderer: "fallback",
  mood: "idle",
  standby: false,
  reducedMotion: false,
};

const noSubscribe = (): (() => void) => () => undefined;
const noSnapshot = (): MascotUiSnapshot => NO_SNAPSHOT;

function menuPoint(element: HTMLElement): ContextMenuPoint {
  const r = element.getBoundingClientRect();
  return { x: r.right, y: r.top };
}

/**
 * The assistant's home: a real button in the layout slot, always mounted. The drawn mascot rests
 * over it; the button shows the static drone icon whenever the drawn one is not resting here
 * (away, on the user's spot, hidden, not loaded yet, without WebGL2, and on the server). It is
 * the keyboard and screen-reader entry at all times.
 */
export function MascotHome({
  size,
  badge,
  ariaLabel,
  showIcon,
  expanded,
  controls,
  onActivate,
  onMenu,
}: MascotHomeProps) {
  const runtime = use(MascotContext);
  const ui = useSyncExternalStore(
    runtime?.ui.subscribe ?? noSubscribe,
    runtime?.ui.getSnapshot ?? noSnapshot,
    runtime?.ui.getServerSnapshot ?? noSnapshot,
  );
  const keyMenuAt = useRef(Number.NEGATIVE_INFINITY);
  const ref = useCallback(
    (element: HTMLButtonElement | null) => {
      if (element === null || runtime === null) return undefined;
      return runtime.registerHome(element);
    },
    [runtime],
  );
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    if (event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey)) {
      event.preventDefault();
      keyMenuAt.current = event.timeStamp;
      onMenu(menuPoint(event.currentTarget));
    }
  };
  const onContextMenu = (event: MouseEvent<HTMLButtonElement>): void => {
    event.preventDefault();
    if (event.timeStamp - keyMenuAt.current < KEY_MENU_ECHO_MS) return;
    // A keyboard-made event has no pointer position: open at the button.
    if (event.clientX === 0 && event.clientY === 0) onMenu(menuPoint(event.currentTarget));
    else onMenu({ x: event.clientX, y: event.clientY });
  };
  const icon = showIcon || !ui.atHome;
  const count =
    badge === null || badge.count <= 0 ? null : badge.count > 9 ? "9+" : `${badge.count}`;
  return (
    <button
      ref={ref}
      type="button"
      aria-label={ariaLabel}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      aria-controls={controls}
      className={cn(
        buttonVariants({ variant: "icon-ghost", rounded: "none", block: false }),
        mascotHomeVariants({ size }),
      )}
      onClick={onActivate}
      onKeyDown={onKeyDown}
      onContextMenu={onContextMenu}
    >
      {icon ? <TradingDroneIcon size={size} /> : null}
      {count === null || badge === null ? null : (
        <span className={mascotHomeBadgeVariants()} aria-hidden="true">
          <Badge variant={badge.attention ? "critical" : "active"}>{count}</Badge>
        </span>
      )}
    </button>
  );
}
