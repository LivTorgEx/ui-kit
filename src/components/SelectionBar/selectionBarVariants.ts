import { cva } from "class-variance-authority";

/**
 * Sticky to the top of the scroll container, above sticky table headers. `stickyOffset` moves
 * the sticky edge below a sticky bar of the page: `app-shell` sits under the `AppShell` top bar
 * (`h-14`) when the window scrolls. While nothing is selected only the visually hidden count
 * remains, so the live region stays in place.
 * Square corners by design (first release): no `rounded-*` on the bar.
 */
export const selectionBarVariants = cva("", {
  variants: {
    visible: {
      true: "sticky z-20 flex min-h-11 flex-wrap items-center gap-x-3 gap-y-2 border border-gray-200 bg-white px-3 py-2 shadow-lg dark:border-gray-700 dark:bg-gray-900",
      false: "sr-only",
    },
    stickyOffset: {
      none: "",
      "app-shell": "",
    },
  },
  compoundVariants: [
    { visible: true, stickyOffset: "none", className: "top-0" },
    { visible: true, stickyOffset: "app-shell", className: "top-14" },
  ],
  defaultVariants: {
    visible: true,
    stickyOffset: "none",
  },
});

export const selectionBarCountVariants = cva(
  "text-sm font-medium tabular-nums text-gray-900 dark:text-gray-100",
);

export const selectionBarActionsVariants = cva("ml-auto flex flex-wrap items-center gap-2");
