import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "cursor-pointer transition-colors disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "border border-transparent bg-emerald-400 text-emerald-950 shadow-none hover:bg-emerald-300",
        secondary:
          "border border-gray-300 bg-white text-gray-700 hover:border-emerald-400 hover:text-emerald-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:text-emerald-300",
        ghost:
          "text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white",
        text: "bg-transparent text-gray-400 hover:bg-transparent hover:text-gray-100 focus-visible:ring-1 focus-visible:ring-teal-500",
        link: "bg-transparent text-teal-700 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 dark:text-teal-300 dark:hover:text-teal-200",
        // The Trade field look, for buttons that open a value picker.
        field:
          "border border-gray-700 bg-[#0b0d0f] text-gray-100 hover:border-gray-500 focus-visible:border-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/20",
        // Destructive actions (delete, remove) are rose; a sell or open-short order is `sell` (red).
        danger: "border border-transparent bg-rose-400 text-white hover:bg-rose-300",
        sell: "border border-transparent bg-red-400 text-white hover:bg-red-300",
        icon: "border border-gray-300 bg-white text-gray-700 hover:border-gray-500 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:border-gray-500 dark:hover:bg-gray-700",
        "icon-ghost":
          "text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white",
        choice: "bg-black text-gray-400 hover:bg-gray-800 hover:text-gray-100 dark:bg-black",
        "choice-selected":
          "bg-emerald-400/10 text-emerald-300 ring-1 ring-inset ring-emerald-400/35 hover:bg-emerald-400/15 dark:bg-emerald-400/10 dark:text-emerald-300 dark:hover:bg-emerald-400/15",
        tab: "border-b-2 border-transparent bg-transparent text-gray-400 hover:bg-gray-800 hover:text-white",
        "tab-selected":
          "border-b-2 border-emerald-400 bg-transparent text-white hover:bg-transparent hover:text-white",
        "tab-pill":
          "bg-transparent text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white",
        "tab-pill-selected":
          "bg-teal-50 text-teal-700 hover:bg-teal-100 dark:bg-teal-900/40 dark:text-teal-400 dark:hover:bg-teal-900/60 dark:hover:text-teal-300",
      },
      // md is the 36px Trade control (the default); xs and sm are the dense terminal sizes for
      // toolbars and panel tabs; 2xs (24px) fits a chart axis row; 3xs (20px) puts three
      // buttons side by side in the price-axis corner beside the time axis (its gear and the
      // auto and log toggles, inside a 60px axis). `inline`, `link` and `text` at `xs` sit in
      // text.
      size: {
        "3xs": "h-5 px-1 py-0 text-xs",
        "2xs": "h-6 px-1.5 py-0 text-xs",
        xs: "h-7 px-2.5 py-0 text-xs",
        inline:
          "h-auto w-full min-w-0 justify-start gap-0 overflow-hidden p-0 font-mono text-[11px] font-normal uppercase leading-none tracking-[0.08em] text-ellipsis whitespace-nowrap",
        sm: "h-8 px-3 py-0 text-xs",
        md: "h-9 px-4 py-0 text-sm",
        lg: "h-9 px-4 py-0 text-sm",
      },
      rounded: {
        md: "rounded-md",
        none: "rounded-none",
      },
      block: {
        true: "flex w-full flex-col items-stretch text-left text-sm font-normal",
        false: "inline-flex items-center justify-center font-semibold",
      },
      // The "on" state of a toggle button (armed tool, active mode). The look is set per variant
      // below; other variants only get `aria-pressed`.
      pressed: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      {
        // Borderless toggles: the kit's emerald selection tint with an inset ring.
        variant: ["ghost", "icon-ghost"],
        pressed: true,
        className:
          "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/30 hover:bg-emerald-100 hover:text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/35 dark:hover:bg-emerald-400/15 dark:hover:text-emerald-200",
      },
      {
        // Bordered toggles: the same tint with an emerald border.
        variant: ["secondary", "icon"],
        pressed: true,
        className:
          "border-emerald-600/40 bg-emerald-50 text-emerald-700 hover:border-emerald-600/60 hover:bg-emerald-100 hover:text-emerald-800 dark:border-emerald-400/50 dark:bg-emerald-400/10 dark:text-emerald-300 dark:hover:border-emerald-400/70 dark:hover:bg-emerald-400/15 dark:hover:text-emerald-200",
      },
      {
        variant: ["icon", "icon-ghost"],
        size: ["md", "lg"],
        block: false,
        className: "w-9 p-0",
      },
      {
        variant: ["icon", "icon-ghost"],
        size: "sm",
        block: false,
        className: "w-8 p-0",
      },
      {
        variant: ["icon", "icon-ghost"],
        size: "xs",
        block: false,
        className: "w-7 p-0",
      },
      {
        variant: ["icon", "icon-ghost"],
        size: "2xs",
        block: false,
        className: "w-6 p-0",
      },
      {
        variant: ["icon", "icon-ghost"],
        size: "3xs",
        block: false,
        className: "w-5 p-0",
      },
      {
        // A field-like trigger (date range, autocomplete): the field's padding and weight.
        variant: "field",
        block: false,
        className: "px-2.5 font-normal",
      },
      {
        variant: "text",
        size: "xs",
        block: false,
        className: "h-auto w-fit justify-start gap-1 p-0 font-normal",
      },
      {
        variant: "link",
        block: false,
        className: "h-auto w-fit gap-1 p-0 font-medium",
      },
    ],
    defaultVariants: {
      variant: "primary",
      size: "md",
      rounded: "none",
      block: false,
      pressed: false,
    },
  },
);
