import { cva } from "class-variance-authority";

/**
 * The command menu inside the dialog body; the list grows with the dialog.
 * Square corners by design (first release): no `rounded-*` on the command menu.
 */
export const commandDialogCommandVariants = cva("[&_[cmdk-list]]:max-h-[min(60dvh,28rem)]");

/** Footer row under the results, for keyboard hints; the border matches `DialogActions`. */
export const commandDialogFooterVariants = cva(
  "flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-t border-gray-800 px-4 py-2 text-xs text-gray-400",
);
