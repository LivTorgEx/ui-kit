"use client";

import { useCallback, useLayoutEffect, useRef, type FocusEvent, type ReactNode } from "react";
import {
  marqueeCopyVariants,
  marqueeTrackVariants,
  marqueeViewportVariants,
} from "./marqueeVariants";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

export type MarqueeGap = "sm" | "md" | "lg";

export interface MarqueeProps {
  /** The running content, for example a row of items. It may change while it runs. */
  children: ReactNode;
  /** Speed in pixels per second. The loop time follows the content width. Default 40. */
  speed?: number;
  /** Space between the items and between the end of the content and its repeat. Default `md`. */
  gap?: MarqueeGap;
  /** Accessible name of the running line (`role="marquee"`), for example "Top movers". */
  ariaLabel?: string;
  /**
   * Pause while the pointer is over the line or keyboard focus is inside it (WCAG 2.2.2). Default
   * `true`. A mouse click that focuses the line does not pause it. Turn it off only when the page
   * offers another way to pause the motion.
   */
  pauseOnHover?: boolean;
}

/** Length of one loop of the animation; the playback rate turns it into `speed`. */
const LOOP_DURATION_MS = 1000;
const VIEWPORT_WIDTH_VAR = "--ltx-marquee-viewport";

/**
 * Position in the loop (0..1) that keeps the strip at the same pixel offset after one copy of the
 * content changes from `previousWidth` to `nextWidth`. The offset is wrapped into the new loop, so
 * a copy that became narrower than the distance already travelled continues from the seam.
 */
function progressForWidthChange(progress: number, previousWidth: number, nextWidth: number) {
  const next = ((progress * previousWidth) / nextWidth) % 1;
  return next < 0 ? next + 1 : next;
}

/**
 * Horizontal running line: the content moves right to left and loops without a seam. It renders
 * the content twice; the repeat is `aria-hidden` and `inert`. Live content (changing values,
 * reordered items) never restarts or jumps the line: one Web Animation moves the strip by half its
 * width for the whole life of the component. When the content width changes, the animation is
 * re-anchored before the next paint so the strip keeps its exact pixel offset (no subpixel
 * rounding), and its playback rate is adjusted so the speed in px/s stays the same. Content
 * narrower than the line still loops. With reduced motion the content stands still and scrolls
 * sideways without a visible scrollbar.
 */
export function Marquee({
  children,
  speed = 40,
  gap = "md",
  ariaLabel,
  pauseOnHover = true,
}: MarqueeProps) {
  const reducedMotion = usePrefersReducedMotion();
  const motion = reducedMotion ? "static" : "animated";
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const appliedRateRef = useRef(0);
  const copyWidthRef = useRef(0);
  const appliedWidthRef = useRef(0);
  const speedRef = useRef(speed);
  const pauseOnHoverRef = useRef(pauseOnHover);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);

  // Applies the current width, speed and pause state to the running animation, if any.
  const syncAnimation = useCallback(() => {
    const animation = animationRef.current;
    if (!animation) return;
    const width = copyWidthRef.current;
    const previousWidth = appliedWidthRef.current;
    if (width > 0 && width !== previousWidth) {
      // The keyframes are relative to the strip width, so the browser has already rescaled the
      // offset to progress * width. Seek to the progress that restores the previous pixel offset;
      // this runs in the ResizeObserver callback, before the resized frame is painted.
      const time = animation.currentTime;
      if (previousWidth > 0 && typeof time === "number") {
        const progress = (time % LOOP_DURATION_MS) / LOOP_DURATION_MS;
        animation.currentTime =
          progressForWidthChange(progress, previousWidth, width) * LOOP_DURATION_MS;
      }
      appliedWidthRef.current = width;
    }
    if (width > 0 && speedRef.current > 0) {
      const rate = (speedRef.current * LOOP_DURATION_MS) / (width * 1000);
      if (rate !== appliedRateRef.current) {
        // Set synchronously (not `updatePlaybackRate`, which applies later) so the rate and the
        // seek above take effect in the same frame; the setter keeps the current time.
        animation.playbackRate = rate;
        appliedRateRef.current = rate;
      }
    }
    const paused =
      width <= 0 ||
      speedRef.current <= 0 ||
      (pauseOnHoverRef.current && (hoveredRef.current || focusedRef.current));
    if (paused) {
      if (animation.playState !== "paused") animation.pause();
    } else if (animation.playState !== "running") {
      animation.play();
    }
  }, []);

  useLayoutEffect(() => {
    speedRef.current = speed;
    pauseOnHoverRef.current = pauseOnHover;
    syncAnimation();
  }, [speed, pauseOnHover, syncAnimation]);

  useLayoutEffect(() => {
    if (reducedMotion) return;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const copy = copyRef.current;
    if (!viewport || !track || !copy) return;

    const measure = () => {
      track.style.setProperty(VIEWPORT_WIDTH_VAR, `${viewport.clientWidth}px`);
      copyWidthRef.current = copy.getBoundingClientRect().width;
      syncAnimation();
    };

    // The keyframes are relative (-50% = one copy plus its gap), so content changes never touch
    // them; a width change re-anchors the current time and the playback rate (see syncAnimation).
    const animation = track.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }],
      { duration: LOOP_DURATION_MS, iterations: Infinity, easing: "linear" },
    );
    animationRef.current = animation;
    appliedRateRef.current = 1;
    appliedWidthRef.current = 0;
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(copy);
    return () => {
      observer.disconnect();
      animation.cancel();
      animationRef.current = null;
      track.style.removeProperty(VIEWPORT_WIDTH_VAR);
    };
  }, [reducedMotion, syncAnimation]);

  const setHovered = (hovered: boolean) => {
    hoveredRef.current = hovered;
    syncAnimation();
  };

  // Only keyboard focus pauses the line; a mouse click focuses it without a visible reason to stop.
  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    focusedRef.current = event.target.matches(":focus-visible");
    syncAnimation();
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    focusedRef.current = false;
    syncAnimation();
  };

  return (
    <div
      ref={viewportRef}
      role="marquee"
      aria-label={ariaLabel}
      tabIndex={0}
      className={marqueeViewportVariants({ motion })}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <div ref={trackRef} className={marqueeTrackVariants({ motion })}>
        <div ref={copyRef} className={marqueeCopyVariants({ gap, motion })}>
          {children}
        </div>
        {reducedMotion ? null : (
          <div aria-hidden="true" inert className={marqueeCopyVariants({ gap, motion })}>
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
