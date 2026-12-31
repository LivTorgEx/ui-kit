"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { PortalContainerContext } from "../../context/PortalContainerContext";
import {
  assistantLayerHostServerSnapshot,
  assistantLayerHostSnapshot,
  subscribeAssistantLayerHost,
} from "./assistantLayerHost";

export interface AssistantLayerProps {
  /**
   * The assistant's surfaces (drone, card, lines, Spotlight, a chat panel). The layer takes no
   * pointer events itself: give each child that should take them `pointer-events-auto`.
   */
  children: ReactNode;
}

/**
 * Keeps the assistant usable above the page's own windows. Its children render through a portal
 * into one fixed full-viewport host (`z-[55]`): above drawers and popovers (z-50) and floating
 * panels (z-40), below toasts and the app's bottom navigation (z-60) and tooltips (z-70).
 *
 * While a kit `Dialog` is open the host moves into the top `<dialog>` element, which the browser
 * draws above everything while it makes the rest of the page inert; it moves back into
 * `document.body` when the dialog closes. The same element moves, so nothing remounts, a canvas
 * keeps its context, and focus inside the host stays where it was. A click in the layer never
 * reaches the dialog's backdrop. Dialogs opened from inside the layer stay the assistant's own.
 *
 * Kit popovers, menus and dialogs opened from inside the layer render into the host. Mount one
 * layer per app; the server render and the first client render show nothing.
 */
export function AssistantLayer({ children }: AssistantLayerProps) {
  const host = useSyncExternalStore(
    subscribeAssistantLayerHost,
    assistantLayerHostSnapshot,
    assistantLayerHostServerSnapshot,
  );
  if (host === null) return null;
  return createPortal(
    <PortalContainerContext.Provider value={host}>{children}</PortalContainerContext.Provider>,
    host,
  );
}
