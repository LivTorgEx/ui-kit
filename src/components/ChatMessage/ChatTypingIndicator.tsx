import { chatTypingDotVariants, chatTypingIndicatorVariants } from "./chatMessageVariants";

export interface ChatTypingIndicatorProps {
  /** Read by screen readers in place of the dots, for example "Typing…". */
  label: string;
}

/** Internal: three pulsing dots while an answer streams before its first text. */
export function ChatTypingIndicator({ label }: ChatTypingIndicatorProps) {
  return (
    <span className={chatTypingIndicatorVariants()}>
      <span aria-hidden="true" className={chatTypingDotVariants({ step: 0 })} />
      <span aria-hidden="true" className={chatTypingDotVariants({ step: 1 })} />
      <span aria-hidden="true" className={chatTypingDotVariants({ step: 2 })} />
      <span className="sr-only">{label}</span>
    </span>
  );
}
