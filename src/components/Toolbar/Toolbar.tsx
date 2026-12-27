"use client";

import {
  useMemo,
  useRef,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "../../utils/cn";
import { ToolbarContext, ToolbarDragContext } from "./toolbarContext";
import type { ToolbarOffset } from "./toolbarDrag";
import {
  createToolbarFocusState,
  handleToolbarBlur,
  handleToolbarClick,
  handleToolbarFocus,
  handleToolbarKeyDown,
  handleToolbarPointerDown,
} from "./toolbarNavigation";
import { ToolbarScrollButton } from "./ToolbarScrollButton";
import type { ToolbarScrollMetrics } from "./toolbarScroll";
import {
  toolbarContentVariants,
  toolbarVariants,
  toolbarViewportVariants,
  type ToolbarDensity,
  type ToolbarEdge,
  type ToolbarOrientation,
} from "./toolbarVariants";
import { useToolbarDrag } from "./useToolbarDrag";
import { useToolbarScroll } from "./useToolbarScroll";

interface ToolbarBaseProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "role" | "aria-label" | "aria-orientation"
> {
  children: ReactNode;
  /** Accessible name, for example "Drawing tools". */
  ariaLabel: string;
  /** Item direction and arrow keys: Left/Right when `horizontal` (default), Up/Down when `vertical`. */
  orientation?: ToolbarOrientation;
  /** `default` or `compact` gaps and padding. */
  density?: ToolbarDensity;
  /** Let the items flow onto more rows (columns when vertical) when they do not fit. */
  wrap?: boolean;
  /**
   * Scroll the items along the orientation when they do not fit, without a visible scrollbar:
   * while they do not fit, an arrow at each end of the bar scrolls them, shown while items are
   * hidden on its side. The wheel, touch and keyboard focus scroll them too. The bar takes its
   * length from its parent, so give the parent a bounded height (width when horizontal). The items
   * do not wrap (`wrap` is ignored).
   */
  scroll?: boolean;
  /**
   * With `scroll`: receives the bar's lengths each time it measures them (the bar or its items
   * change size, the items scroll). For a bar that adapts its items to its room, such as buttons
   * that show icons only while their labels do not fit (`content` is more than `frame`).
   */
  onScrollMetrics?: (metrics: ToolbarScrollMetrics) => void;
}

export interface InlineToolbarProps extends ToolbarBaseProps {
  /** `inline` (default): a strip in the layout. */
  appearance?: "inline";
  /**
   * The side of the hairline: `end` (default) below a horizontal toolbar or right of a vertical
   * one; `start` above a horizontal toolbar or left of a vertical one.
   */
  edge?: ToolbarEdge;
  offset?: never;
  onOffsetChange?: never;
}

export interface FloatingToolbarProps extends ToolbarBaseProps {
  /** `floating`: a raised bar over content, placed with layout classes. */
  appearance: "floating";
  edge?: never;
  /**
   * Controlled move from the place the layout classes give, in CSS pixels (`null` or unset: that
   * place). The bar is shown inside the element it is positioned in: an offset that does not fit
   * (after a resize) is shown at the nearest fitting place, without a change event.
   */
  offset?: ToolbarOffset | null;
  /**
   * Makes the bar draggable by its `ToolbarDragHandle`. Called once when a drag ends, with the
   * new offset; store it and pass it back as `offset`. Without it the handle is not rendered.
   */
  onOffsetChange?: (offset: ToolbarOffset) => void;
}

export type ToolbarProps = InlineToolbarProps | FloatingToolbarProps;

/**
 * A row (or column) of controls with `role="toolbar"`, one Tab stop and roving focus: arrow keys
 * along the orientation move between the items (wrapping), Home/End jump to the ends, Tab leaves,
 * and Tab back in returns to the item that had focus last. Items are any enabled kit controls
 * (`Button` with `pressed` for toggles, menus, `GroupButton`, fields), grouped with
 * `ToolbarGroup` and divided by `ToolbarSeparator`. Text fields, selects and sliders keep their
 * own arrow keys. A floating toolbar with `onOffsetChange` is moved by its `ToolbarDragHandle`.
 * With `scroll` the items scroll inside a bar too short for them, with an arrow at each end.
 */
export function Toolbar({
  children,
  ariaLabel,
  orientation = "horizontal",
  appearance = "inline",
  edge = "end",
  density = "default",
  wrap = false,
  scroll = false,
  onScrollMetrics,
  offset,
  onOffsetChange,
  className,
  style,
  onKeyDown,
  onFocus,
  onBlur,
  onPointerDownCapture,
  onClickCapture,
  ...props
}: ToolbarProps) {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const focusState = useRef(createToolbarFocusState());
  const wraps = wrap && !scroll;
  const context = useMemo(
    () => ({ orientation, density, wrap: wraps }),
    [orientation, density, wraps],
  );
  const { shown, handle } = useToolbarDrag({
    toolbarRef,
    floating: appearance === "floating",
    offset,
    onOffsetChange,
  });
  const moved = shown.x !== 0 || shown.y !== 0;
  const scrolling = useToolbarScroll({
    toolbarRef,
    viewportRef,
    contentRef,
    orientation,
    enabled: scroll,
    onMetrics: onScrollMetrics,
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    handleToolbarKeyDown(event.currentTarget, orientation, focusState.current, event);
  };

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    onFocus?.(event);
    handleToolbarFocus(event.currentTarget, focusState.current, event.target, event.relatedTarget);
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    onBlur?.(event);
    handleToolbarBlur(event.currentTarget, focusState.current, event.relatedTarget);
  };

  const handlePointerDownCapture = (event: PointerEvent<HTMLDivElement>) => {
    onPointerDownCapture?.(event);
    handleToolbarPointerDown(event.currentTarget, focusState.current, event.target);
  };

  const handleClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    onClickCapture?.(event);
    handleToolbarClick(focusState.current);
  };

  return (
    <ToolbarContext.Provider value={context}>
      <ToolbarDragContext.Provider value={handle}>
        <div
          {...props}
          ref={toolbarRef}
          role="toolbar"
          aria-label={ariaLabel}
          aria-orientation={orientation}
          className={cn(
            toolbarVariants({ orientation, appearance, edge, density, wrap: wraps, scroll }),
            className,
          )}
          // The move composes with the layout classes' own translate (a separate property).
          style={
            moved ? { ...style, transform: `translate3d(${shown.x}px, ${shown.y}px, 0)` } : style
          }
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onPointerDownCapture={handlePointerDownCapture}
          onClickCapture={handleClickCapture}
        >
          {scroll ? (
            <>
              {scrolling.state.overflow ? (
                <ToolbarScrollButton
                  orientation={orientation}
                  direction="back"
                  available={scrolling.state.back}
                  onScroll={scrolling.scroll}
                />
              ) : null}
              <div
                ref={viewportRef}
                className={toolbarViewportVariants({ orientation })}
                onScroll={scrolling.update}
              >
                <div ref={contentRef} className={toolbarContentVariants({ orientation, density })}>
                  {children}
                </div>
              </div>
              {scrolling.state.overflow ? (
                <ToolbarScrollButton
                  orientation={orientation}
                  direction="forward"
                  available={scrolling.state.forward}
                  onScroll={scrolling.scroll}
                />
              ) : null}
            </>
          ) : (
            children
          )}
        </div>
      </ToolbarDragContext.Provider>
    </ToolbarContext.Provider>
  );
}
