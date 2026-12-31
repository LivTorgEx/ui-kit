import {
  setAssistantLayerHost,
  subscribeModalSurfaces,
  topPageModalDialog,
} from "../../context/modalSurfaceStore";
import { assistantLayerHostVariants } from "./assistantLayerVariants";

/**
 * The one host element of the assistant layer, kept outside the React tree. It is attached while
 * an `AssistantLayer` is mounted: inside the top modal `<dialog>` of the page while one is open
 * (the browser makes the rest of the page inert and draws the dialog above everything), else in
 * `document.body`. A move re-parents the same element, so nothing inside remounts and a canvas
 * keeps its drawing context.
 */
let host: HTMLDivElement | null = null;
let attached = false;
const listeners = new Set<() => void>();
let stopFollowing: (() => void) | null = null;

function createHost(): HTMLDivElement {
  const element = document.createElement("div");
  element.className = assistantLayerHostVariants();
  element.dataset.assistantLayer = "";
  return element;
}

/** Puts `element` back into focus when a move took it away. */
function keepFocus(element: HTMLElement, node: HTMLDivElement) {
  if (!element.isConnected || !node.contains(element) || document.activeElement === element) {
    return;
  }
  element.focus({ preventScroll: true });
}

/**
 * Moves the host into the top page dialog, or back into `document.body`. Re-parenting blurs a
 * focused element inside the host, so focus returns to it, also after the microtask in which a
 * closing dialog focuses the element that opened it.
 */
function placeHost(node: HTMLDivElement) {
  const parent = topPageModalDialog() ?? document.body;
  if (node.parentNode === parent) return;
  const active = document.activeElement;
  const focused = active instanceof HTMLElement && node.contains(active) ? active : null;
  parent.appendChild(node);
  if (focused === null) return;
  keepFocus(focused, node);
  queueMicrotask(() => keepFocus(focused, node));
}

function attach() {
  if (host === null) host = createHost();
  const node = host;
  placeHost(node);
  setAssistantLayerHost(node);
  stopFollowing = subscribeModalSurfaces(() => placeHost(node));
  attached = true;
}

function detach() {
  stopFollowing?.();
  stopFollowing = null;
  setAssistantLayerHost(null);
  host?.remove();
  attached = false;
}

/**
 * `useSyncExternalStore` subscription: the first subscriber attaches the host and the last one
 * detaches it, so the host is in the document exactly while a layer is mounted.
 */
export function subscribeAssistantLayerHost(listener: () => void): () => void {
  listeners.add(listener);
  if (!attached) attach();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && attached) detach();
  };
}

/** The attached host, or null before the first subscriber attached it. */
export function assistantLayerHostSnapshot(): HTMLDivElement | null {
  return attached ? host : null;
}

/** The server render and hydration have no host. */
export function assistantLayerHostServerSnapshot(): HTMLDivElement | null {
  return null;
}
