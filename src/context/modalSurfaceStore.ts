/**
 * The open modal surfaces of the page, in the order they opened (the last one is on top). A kit
 * `Dialog` joins after `showModal()` and leaves when it closes; a kit `Drawer` joins while it is
 * open. The assistant layer reads it to follow the top modal `<dialog>`, and `useModalSurfaces`
 * reads it for the app. A module store, so every reader sees the same surfaces without a
 * provider; it changes only from effects, never on the server.
 */

export type ModalSurfaceKind = "dialog" | "drawer";

/** One open modal surface and its root element. */
export type ModalSurface =
  | { kind: "dialog"; element: HTMLDialogElement }
  | { kind: "drawer"; element: HTMLElement };

/** Whether a modal surface of the page is open, and the kind of the top one. */
export interface ModalSurfacesSnapshot {
  open: boolean;
  topKind: ModalSurfaceKind | null;
}

const CLOSED: ModalSurfacesSnapshot = { open: false, topKind: null };

const surfaces: ModalSurface[] = [];
const listeners = new Set<() => void>();
/** The assistant layer's host: surfaces inside it belong to the assistant, not to the page. */
let assistantLayerHost: HTMLElement | null = null;
let snapshot: ModalSurfacesSnapshot = CLOSED;

function ownedByAssistant(surface: ModalSurface): boolean {
  return assistantLayerHost !== null && assistantLayerHost.contains(surface.element);
}

function pageSurfaces(): ModalSurface[] {
  return surfaces.filter((surface) => !ownedByAssistant(surface));
}

/** Recomputes the snapshot (a new object only when it changed) and tells every listener. */
function changed() {
  const page = pageSurfaces();
  const top = page.length === 0 ? null : page[page.length - 1];
  const topKind = top === null ? null : top.kind;
  if (snapshot.open !== (top !== null) || snapshot.topKind !== topKind) {
    snapshot = top === null ? CLOSED : { open: true, topKind };
  }
  listeners.forEach((listener) => listener());
}

/**
 * Adds an open surface on top; the returned function removes it (calling it again does nothing).
 */
export function registerModalSurface(surface: ModalSurface): () => void {
  surfaces.push(surface);
  changed();
  let registered = true;
  return () => {
    if (!registered) return;
    registered = false;
    const index = surfaces.indexOf(surface);
    if (index !== -1) surfaces.splice(index, 1);
    changed();
  };
}

export function subscribeModalSurfaces(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The current snapshot; the same object until a surface opens or closes. */
export function modalSurfacesSnapshot(): ModalSurfacesSnapshot {
  return snapshot;
}

/** The server render and hydration: nothing is open. */
export function serverModalSurfacesSnapshot(): ModalSurfacesSnapshot {
  return CLOSED;
}

/**
 * The top open modal `<dialog>` of the page, skipping dialogs inside the assistant layer, or
 * null. Surfaces above it that are not dialogs (a drawer opened from it) do not count: the
 * browser keeps the page outside the top dialog inert either way.
 */
export function topPageModalDialog(): HTMLDialogElement | null {
  const page = pageSurfaces();
  for (let index = page.length - 1; index >= 0; index -= 1) {
    const surface = page[index];
    if (surface.kind === "dialog" && surface.element.open && surface.element.isConnected) {
      return surface.element;
    }
  }
  return null;
}

/** Set by the assistant layer while it is mounted, so its own surfaces are not page surfaces. */
export function setAssistantLayerHost(host: HTMLElement | null) {
  if (assistantLayerHost === host) return;
  assistantLayerHost = host;
  changed();
}
