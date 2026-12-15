import { cva } from "class-variance-authority";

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
      size: {
        default: "min-h-10 px-2.5 py-2 text-sm",
        compact: "min-h-9 px-2 py-1 text-xs",
      },
      itemAppearance: {
        buttons: "rounded-sm",
        list: "rounded-none",
      },
      selected: {
        true: "bg-emerald-500/10 text-white",
        false: "text-gray-300 hover:bg-gray-800/70 hover:text-white focus-visible:bg-gray-800/70",
      },
    },
  },
);
