import type { ReactNode, Ref } from "react";
import { RotateCw } from "lucide-react";
import { Alert } from "../Alert/Alert";
import { Button } from "../Button/Button";

export interface ChatMessageErrorProps {
  /** The error text. */
  children: ReactNode;
  onRetry?: () => void;
  retryLabel: string;
  /** The error alert, whose text the thread announces. */
  ref?: Ref<HTMLDivElement>;
}

/** Internal: a message's error as an `Alert`, with a Retry button when `onRetry` is set. */
export function ChatMessageError({ children, onRetry, retryLabel, ref }: ChatMessageErrorProps) {
  return (
    <div className="flex flex-col items-start gap-2">
      <div ref={ref}>
        <Alert variant="error">{children}</Alert>
      </div>
      {onRetry ? (
        <Button type="button" variant="secondary" size="xs" className="gap-1.5" onClick={onRetry}>
          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
