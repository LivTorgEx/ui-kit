import type { MascotMode, MascotRendererKind, MascotState } from "./types";

/** `speech`: say(); `thought`: thinking; `standby`: resting; `alert`: refusals. */
export type MascotBubbleKind = "speech" | "thought" | "standby" | "alert";

export interface MascotBubbleView {
  /** Changes with every new bubble (React key, re-measure). */
  readonly id: number;
  readonly kind: MascotBubbleKind;
  readonly text: string;
}

/** Overlay state for React; replaced (never mutated) on every change. */
export interface MascotUiSnapshot {
  readonly mode: MascotMode;
  readonly bubble: MascotBubbleView | null;
  /** A character is drawn: shown, loaded, rendering (not hidden, no lost context, WebGL works). */
  readonly drawn: boolean;
  /**
   * Home mode: the drawn mascot rests over its home slot (no spot of the user's, no command,
   * not away, not dragged). The home button shows its static icon otherwise.
   */
  readonly atHome: boolean;
  readonly renderer: MascotRendererKind;
  readonly mood: MascotState;
  readonly standby: boolean;
  readonly reducedMotion: boolean;
}

const INITIAL: MascotUiSnapshot = {
  mode: "home",
  bubble: null,
  drawn: false,
  atHome: false,
  renderer: "fallback",
  mood: "idle",
  standby: false,
  reducedMotion: false,
};

function same(a: MascotUiSnapshot, b: MascotUiSnapshot): boolean {
  return (
    a.mode === b.mode &&
    a.bubble === b.bubble &&
    a.drawn === b.drawn &&
    a.atHome === b.atHome &&
    a.renderer === b.renderer &&
    a.mood === b.mood &&
    a.standby === b.standby &&
    a.reducedMotion === b.reducedMotion
  );
}

/** A tiny external store for `useSyncExternalStore`. */
export class MascotUiStore {
  private snapshot: MascotUiSnapshot = INITIAL;
  private readonly listeners = new Set<() => void>();

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  readonly getSnapshot = (): MascotUiSnapshot => this.snapshot;

  /** The server render and the hydrating render: nothing is drawn yet. */
  readonly getServerSnapshot = (): MascotUiSnapshot => INITIAL;

  patch(patch: Partial<MascotUiSnapshot>): void {
    const next: MascotUiSnapshot = { ...this.snapshot, ...patch };
    if (same(next, this.snapshot)) return;
    this.snapshot = next;
    for (const listener of this.listeners) listener();
  }
}
