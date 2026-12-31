"use client";

import { useSyncExternalStore } from "react";

import {
  modalSurfacesSnapshot,
  serverModalSurfacesSnapshot,
  subscribeModalSurfaces,
  type ModalSurfacesSnapshot,
} from "../../context/modalSurfaceStore";

/**
 * Whether one of the page's modal surfaces is open (a kit `Dialog` or `Drawer`), and the kind of
 * the top one. Surfaces inside the `AssistantLayer` are the assistant's own and do not count.
 * Re-renders only when either value changes; nothing is open on the server and in the first
 * client render.
 */
export function useModalSurfaces(): ModalSurfacesSnapshot {
  return useSyncExternalStore(
    subscribeModalSurfaces,
    modalSurfacesSnapshot,
    serverModalSurfacesSnapshot,
  );
}
