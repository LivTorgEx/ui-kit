import type { ReactNode } from "react";

/** One item of a `Lightbox`. */
export interface LightboxItem {
  id: string;
  /** Name of the item, for example the file name. Part of the dialog's accessible name. */
  label: string;
  /**
   * What to show: an `<img>` (it fits the screen) or a player in a `MediaFrame kind="video"`
   * (it fills the stage). Give images an `alt`.
   */
  content: ReactNode;
  /** Offers the Fit / Actual size toggle; at actual size the item scrolls in both directions. */
  zoomable?: boolean;
}

/** `fit`: the item fits the stage. `actual`: its own size, scrolling in both directions. */
export type LightboxZoom = "fit" | "actual";

export interface LightboxProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The items in order. With `total`, the loaded part of a longer sequence, from its start. */
  items: readonly LightboxItem[];
  /** Position (0-based) of the item shown. */
  index: number;
  /** Prev, Next and the arrow, Home and End keys ask for another position. */
  onIndexChange: (index: number) => void;
  /** Buttons for the item shown, at the end of the toolbar, for example Download. */
  actions?: ReactNode;
  /** Facts about the item shown, in the toolbar, for example who added it and its size. */
  footer?: ReactNode;
  /**
   * Counter text for a position (0-based) and the total, for example
   * `(index, total) => \`Image ${index + 1} of ${total}\``. It starts the dialog's title and
   * accessible name ("Image 2 of 4: diagram.png").
   */
  counterLabel: (index: number, total: number) => string;
  /**
   * Length of the whole sequence when `items` holds only its loaded start. Next stays enabled up
   * to it; a position past the loaded items shows a loading state until they are added (load
   * them in `onIndexChange`). Defaults to the number of items.
   */
  total?: number;
}
