"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type ReactNode,
} from "react";
import { Toast } from "../components/Toast/Toast";
import type { ToastAction, ToastApi, ToastOptions, ToastTone } from "../components/Toast/types";

export const ToastContext = createContext<ToastApi | null>(null);

export interface ToastProviderProps {
  children: ReactNode;
  /** Toasts on screen at once; later toasts wait in order until one closes. */
  maxVisible?: number;
  /** Accessible name of the toast list. F8 moves focus to the list while it has toasts. */
  label?: string;
  /** Accessible name of each toast's close button. */
  dismissLabel?: string;
}

interface ToastRecord {
  id: string;
  /** Increases each time `update` replaces the content. */
  revision: number;
  tone: ToastTone;
  title: ReactNode;
  description?: ReactNode;
  action?: ToastAction;
  durationMs: number;
}

const DEFAULT_DURATION_MS = 5000;
const ERROR_DURATION_MS = 8000;
const FOCUS_HOTKEY = "F8";

function toastRecord(
  id: string,
  revision: number,
  { tone = "info", title, description, action, durationMs }: ToastOptions,
): ToastRecord {
  return {
    id,
    revision,
    tone,
    title,
    description,
    action,
    durationMs: durationMs ?? (tone === "error" ? ERROR_DURATION_MS : DEFAULT_DURATION_MS),
  };
}

/**
 * Renders the toast list (fixed bottom-right) and provides `useToast`. Error toasts are
 * announced assertively, other tones politely. Toasts stack oldest first; the countdown pauses
 * while the pointer is over them or focus is inside them; Esc closes the focused toast.
 * `update` replaces a toast's content in place, for example a pending toast that settles.
 */
export function ToastProvider({
  children,
  maxVisible = 4,
  label = "Notifications",
  dismissLabel = "Dismiss",
}: ToastProviderProps) {
  const idPrefix = useId();
  const counterRef = useRef(0);
  const viewportRef = useRef<HTMLElement>(null);
  const [toasts, setToasts] = useState<readonly ToastRecord[]>([]);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [politeRegion, setPoliteRegion] = useState<HTMLDivElement | null>(null);
  const [assertiveRegion, setAssertiveRegion] = useState<HTMLDivElement | null>(null);

  // The last toast can disappear under the pointer without a pointerleave event.
  if (hovered && toasts.length === 0) setHovered(false);

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback(
    (options: ToastOptions) => {
      counterRef.current += 1;
      const id = `${idPrefix}toast-${counterRef.current}`;
      const record = toastRecord(id, 0, options);
      setToasts((current) => [...current, record]);
      return id;
    },
    [idPrefix],
  );

  const update = useCallback((id: string, options: ToastOptions) => {
    setToasts((current) =>
      current.some((toast) => toast.id === id)
        ? current.map((toast) =>
            toast.id === id ? toastRecord(id, toast.revision + 1, options) : toast,
          )
        : current,
    );
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      show,
      success: (title, description) => show({ tone: "success", title, description }),
      error: (title, description) => show({ tone: "error", title, description }),
      update,
      dismiss,
    }),
    [show, update, dismiss],
  );

  const focusViewport = useCallback(() => {
    viewportRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const viewport = viewportRef.current;
      if (
        event.key !== FOCUS_HOTKEY ||
        viewport === null ||
        viewport.querySelector("li") === null
      ) {
        return;
      }
      event.preventDefault();
      viewport.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const visibleToasts = toasts.slice(0, Math.max(1, Math.floor(maxVisible)));
  const paused = hovered || focusWithin;

  return (
    <ToastContext.Provider value={api}>
      {children}
      <section
        ref={viewportRef}
        aria-label={label}
        tabIndex={-1}
        className="pointer-events-none fixed bottom-4 right-4 z-[60] w-[min(92vw,380px)] focus-visible:outline-none"
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocusWithin(true)}
        onBlur={(event: FocusEvent<HTMLElement>) => {
          const next = event.relatedTarget;
          if (next === null || !event.currentTarget.contains(next)) setFocusWithin(false);
        }}
      >
        <ol className="flex flex-col gap-2">
          {visibleToasts.map((toast) => (
            <Toast
              key={toast.id}
              {...toast}
              paused={paused}
              dismissLabel={dismissLabel}
              announcer={toast.tone === "error" ? assertiveRegion : politeRegion}
              onDismiss={dismiss}
              onFocusLost={focusViewport}
            />
          ))}
        </ol>
      </section>
      <div ref={setPoliteRegion} role="status" aria-live="polite" className="sr-only" />
      <div ref={setAssertiveRegion} role="alert" aria-live="assertive" className="sr-only" />
    </ToastContext.Provider>
  );
}
