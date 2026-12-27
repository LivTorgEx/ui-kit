import { cva } from "class-variance-authority";

/** Square corners by design (first release): no `rounded-*` on menus. */
export const menuContentVariants = cva(
  "ltx-dropdown-menu-content max-w-[calc(100vw-1rem)] overflow-hidden border-gray-700 bg-gray-950 p-0 text-gray-100 shadow-2xl ring-1 ring-white/5",
  {
    variants: {
      size: {
        default: "w-56 rounded-none",
        compact: "w-48 rounded-none",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

export const menuOptionVariants = cva(
  "group flex w-full cursor-pointer items-center justify-between gap-3 text-left outline-none transition-colors duration-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-emerald-400/60",
  {
    variants: {
      // A row is the 36px control height; its text lines up with the trigger's.
      size: {
        default: "min-h-9 px-2.5 py-1.5 text-sm leading-5",
        compact: "min-h-8 px-2 py-1 text-xs",
      },
      itemAppearance: {
        buttons: "rounded-none",
        list: "rounded-none",
      },
      selected: {
        true: "bg-emerald-500/10 font-medium text-emerald-200 hover:bg-emerald-500/15 focus-visible:bg-emerald-500/15",
        false:
          "text-gray-300 hover:bg-gray-800 hover:text-white focus-visible:bg-gray-800 focus-visible:text-white",
      },
    },
    defaultVariants: {
      size: "default",
      itemAppearance: "list",
      selected: false,
    },
  },
);
