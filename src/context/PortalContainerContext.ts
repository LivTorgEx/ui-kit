"use client";

import { createContext } from "react";

/**
 * Where kit overlays (popovers, menus, tooltips) render their portal. A modal `Dialog` provides
 * its `<dialog>` element: the open dialog sits in the browser's top layer and makes the rest of
 * the page inert, so an overlay portalled to `document.body` would show under the dialog and take
 * no input. `null` (outside any dialog) portals to `document.body`.
 */
export const PortalContainerContext = createContext<HTMLElement | null>(null);
