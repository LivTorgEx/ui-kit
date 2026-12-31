import type { ReactNode } from "react";
import { Check, X } from "lucide-react";
import { Spinner } from "../Spinner/Spinner";
import type { ChatToolStatus } from "./chatMessageTypes";
import { chatToolStatusIconVariants, chatToolStatusVariants } from "./chatMessageVariants";

export interface ChatToolStatusLineProps {
  status: ChatToolStatus;
  /** The line text for the status, such as "Running get_positions". */
  children: ReactNode;
}

/**
 * Internal: the compact line of a `tool` message, a spinner while the call runs, then a check or
 * a cross. The icon is decorative; the text carries the status.
 */
export function ChatToolStatusLine({ status, children }: ChatToolStatusLineProps) {
  return (
    <div className={chatToolStatusVariants({ status })}>
      <span aria-hidden="true" className={chatToolStatusIconVariants({ status })}>
        {status === "running" ? <Spinner size="sm" /> : status === "done" ? <Check /> : <X />}
      </span>
      <span className="min-w-0 truncate">{children}</span>
    </div>
  );
}
