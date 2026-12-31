"use client";

import { use, useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { OverlayInsetsContext } from "../context/OverlayInsetsContext";
import { MascotContext } from "./MascotContext";
import { MascotRuntime } from "./engine/mascotRuntime";
import type {
  MascotEvent,
  MascotLabels,
  MascotMode,
  MascotSpot,
  MascotState,
} from "./engine/types";

export interface MascotProviderProps {
  /** State the app asks for (the drone's mood). */
  state: MascotState;
  /** Texts the mascot shows or says. */
  labels: MascotLabels;
  /**
   * Where the user dragged the mascot, as fractions of the viewport inside the app's fixed bars
   * (`OverlayInsetsProvider`); null rests it on the home slot (`MascotHome`). Keep it in the app
   * (it may persist it); `onRestSpotChange` reports a drop.
   */
  restSpot: MascotSpot | null;
  /** Draws no mascot and releases its renderer; the home button shows the icon. */
  hidden: boolean;
  /** Overrides the system's reduced-motion setting; unset follows it. */
  reducedMotion?: boolean;
  /**
   * `home` (default): the app's assistant. It rests at the home slot or the user's spot, flies
   * only for commands, and takes the pointer only on its drawn body (`MascotStage`). `free`: the
   * prototype playground (wander, grab, throw, poke, speech bubble).
   */
  mode?: MascotMode;
  /**
   * The user dropped the mascot on a new spot. This is the one place to keep (and persist) the
   * spot: store it and pass it back as `restSpot`. `MascotStage`'s `onDragEnd` reports the same
   * drop as a gesture; do not store it there too.
   */
  onRestSpotChange: (spot: MascotSpot | null) => void;
  /** Command results, presses, drags, refusals, standby changes (free mode: grabs, throws, pokes). */
  onEvent: (event: MascotEvent) => void;
  children?: ReactNode;
}

/**
 * Owns one mascot runtime and provides `useMascot`, `useMascotTarget` and `useMascotAnchor`.
 * It draws nothing itself: `MascotHome` is the button in the layout slot, `MascotStage` the
 * drawn mascot (inside `AssistantLayer`).
 */
export function MascotProvider({
  state,
  labels,
  restSpot,
  hidden,
  reducedMotion,
  mode = "home",
  onRestSpotChange,
  onEvent,
  children,
}: MascotProviderProps) {
  const insets = use(OverlayInsetsContext);
  const [runtime] = useState(
    () => new MascotRuntime({ flush: flushSync, mode, labels, restSpot, hidden }),
  );
  useEffect(() => {
    runtime.setMood(state);
  }, [runtime, state]);
  useEffect(() => {
    runtime.setLabels(labels);
  }, [runtime, labels]);
  useEffect(() => {
    runtime.setMode(mode);
  }, [runtime, mode]);
  useEffect(() => {
    runtime.setRestSpot(restSpot);
  }, [runtime, restSpot]);
  useEffect(() => {
    runtime.setHidden(hidden);
  }, [runtime, hidden]);
  useEffect(() => {
    runtime.setReducedMotionOverride(reducedMotion ?? null);
  }, [runtime, reducedMotion]);
  useEffect(() => {
    runtime.setInsets(insets);
  }, [runtime, insets]);
  useEffect(() => {
    runtime.setProviderHandlers({ onRestSpotChange, onEvent });
    return () => runtime.setProviderHandlers(null);
  }, [runtime, onRestSpotChange, onEvent]);
  return <MascotContext value={runtime}>{children}</MascotContext>;
}
