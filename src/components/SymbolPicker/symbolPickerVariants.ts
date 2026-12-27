import { cva } from "class-variance-authority";

/** The dialog body area, layered over the kit `Dialog`'s: no padding, the panel fills it. */
export const symbolPickerDialogContentVariants = cva("flex min-h-0 flex-col overflow-hidden p-0");

/** The dialog panel: the dialog's height on small screens, a tall fixed list from `sm`. */
export const symbolPickerDialogBodyVariants = cva(
  "flex min-h-0 flex-1 flex-col sm:h-[min(40rem,calc(100dvh-10rem))] sm:flex-none",
);

/** The caller's accessory row between the search field and the list. */
export const symbolPickerAccessoryVariants = cva(
  "shrink-0 border-b border-gray-200 px-2 py-1.5 dark:border-gray-800",
);

/** A row of filter chips (instrument types, providers) that scrolls sideways when it is long. */
export const symbolPickerChipBarVariants = cva(
  "flex shrink-0 items-center gap-1 overflow-x-auto border-b border-gray-200 px-2 py-1.5 dark:border-gray-800",
);

/** The label lines of a dialog row; a market under another row's "+N" is indented. */
export const symbolPickerDialogLabelVariants = cva("flex min-w-0 flex-1 flex-col text-left", {
  variants: {
    nested: {
      true: "pl-6",
      false: "",
    },
  },
  defaultVariants: {
    nested: false,
  },
});

/** Line 2 of a dialog row: the description, then the type tag. */
export const symbolPickerDialogDetailsVariants = cva("flex min-w-0 items-center gap-1.5");

/** The trailing columns of a dialog row; rows share their widths, so they line up. */
export const symbolPickerDialogColumnVariants = cva("shrink-0", {
  variants: {
    column: {
      provider: "w-28",
      more: "flex w-14 justify-end",
      actions: "flex w-7 justify-center",
    },
  },
});

/** The "+N" button, layered over the `secondary` `Button`: the count, then a small chevron. */
export const symbolPickerMoreButtonVariants = cva("gap-0.5 px-1.5 font-normal");

/** The dialog list's scrolling element: the rest of the panel's height. */
export const symbolPickerDialogListVariants = cva("min-h-0 flex-1 overflow-y-auto");

/** The dialog listbox: as tall as all its rows, which it positions. */
export const symbolPickerDialogListboxVariants = cva("relative");

/** The text under the rows when no market matches. */
export const symbolPickerEmptyVariants = cva("py-6");

/** The dialog list's sortable header, shown with caller columns. */
export const symbolPickerDialogHeaderVariants = cva(
  "shrink-0 border-b border-gray-200 dark:border-gray-800",
);

/** The header row, laid out like the dialog rows so the columns line up. */
export const symbolPickerDialogHeaderRowVariants = cva("flex h-8 items-center gap-2 px-2");

/** The "+N" chevron points up while the other providers' rows show. */
export const symbolPickerMoreChevronVariants = cva("transition-transform", {
  variants: {
    expanded: {
      true: "rotate-180",
      false: "",
    },
  },
  defaultVariants: {
    expanded: false,
  },
});

/** A chip label with a leading icon, for example "Favorites". */
export const symbolPickerChipLabelVariants = cva("inline-flex items-center gap-1");
