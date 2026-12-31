import { cva } from "class-variance-authority";

/**
 * The message row by role: `user` on the right (the avatar after the bubble), `assistant` and
 * `tool` on the left, `system` centred without an avatar.
 */
export const chatMessageVariants = cva("flex min-w-0", {
  variants: {
    role: {
      user: "flex-row-reverse items-start gap-2",
      assistant: "items-start gap-2",
      system: "justify-center px-6",
      tool: "items-start gap-2",
    },
  },
});

/** The column beside the avatar: meta line, content, error and actions. */
export const chatMessageBodyVariants = cva("flex min-w-0 flex-col gap-1.5", {
  variants: {
    role: {
      user: "max-w-[85%] items-end",
      assistant: "flex-1",
      system: "items-center text-center",
      tool: "flex-1",
    },
  },
});

/** Author and time. */
export const chatMessageMetaVariants = cva(
  "flex min-w-0 items-baseline gap-2 text-xs text-gray-500 dark:text-gray-400",
  {
    variants: {
      role: {
        user: "flex-row-reverse",
        assistant: "",
        system: "",
        tool: "",
      },
    },
  },
);

export const chatMessageAuthorVariants = cva(
  "min-w-0 truncate font-medium text-gray-700 dark:text-gray-300",
);

/**
 * The content. A `user` message is a square emerald-tinted bubble that keeps the line breaks of
 * its text; an `assistant` message is plain text on the surface; `system` is a muted note;
 * `tool` details sit under the status line behind a hairline.
 */
export const chatMessageContentVariants = cva("min-w-0 max-w-full break-words", {
  variants: {
    role: {
      user: "whitespace-pre-wrap border border-emerald-200 bg-emerald-50 px-3 py-2 text-left text-sm leading-relaxed text-gray-900 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-gray-100",
      assistant: "text-sm leading-relaxed text-gray-900 dark:text-gray-100",
      system: "text-xs text-gray-500 dark:text-gray-400",
      tool: "border-l-2 border-gray-200 pl-2 text-xs text-gray-600 dark:border-gray-700 dark:text-gray-400",
    },
  },
});

/** The caret after text that is still streaming. Decorative; it stops with reduced motion. */
export const chatMessageCaretVariants = cva(
  "ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse bg-emerald-500 motion-reduce:animate-none dark:bg-emerald-400",
);

/** The row of message actions, such as a copy button. */
export const chatMessageActionsVariants = cva("flex flex-wrap items-center gap-1", {
  variants: {
    role: {
      user: "justify-end",
      assistant: "",
      system: "justify-center",
      tool: "",
    },
  },
});

/** The dots shown while an answer streams before its first text. */
export const chatTypingIndicatorVariants = cva("inline-flex items-center gap-1 py-1.5");

export const chatTypingDotVariants = cva(
  "h-1.5 w-1.5 animate-pulse rounded-full bg-gray-400 motion-reduce:animate-none dark:bg-gray-500",
  {
    variants: {
      step: {
        0: "",
        1: "[animation-delay:200ms]",
        2: "[animation-delay:400ms]",
      },
    },
  },
);

/** The compact line of a `tool` message: status icon, then "Running <tool>" and the like. */
export const chatToolStatusVariants = cva("flex min-w-0 items-center gap-1.5 text-xs", {
  variants: {
    status: {
      running: "text-gray-600 dark:text-gray-400",
      done: "text-gray-600 dark:text-gray-400",
      failed: "text-rose-700 dark:text-rose-300",
    },
  },
});

export const chatToolStatusIconVariants = cva(
  "flex h-4 w-4 shrink-0 items-center justify-center [&>svg]:h-3.5 [&>svg]:w-3.5",
  {
    variants: {
      status: {
        running: "",
        done: "text-emerald-600 dark:text-emerald-400",
        failed: "text-rose-600 dark:text-rose-400",
      },
    },
  },
);

export const chatToolNameVariants = cva("font-mono text-[11px] text-gray-800 dark:text-gray-200");
