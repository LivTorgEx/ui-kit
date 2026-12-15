import { autocompleteStatusVariants } from "./autocompleteVariants";
import type { AsyncOptionsStatus } from "./useAsyncOptions";

export interface AutocompleteStatusTexts {
  minCharsText: string;
  loadingText: string;
  errorText: string;
  emptyText: string;
}

export interface AutocompleteStatusProps extends AutocompleteStatusTexts {
  status: AsyncOptionsStatus;
  /** Whether options are listed under the message. */
  hasOptions: boolean;
}

/**
 * Internal: the async-mode message of `Autocomplete` and `AutocompleteMultiselect` (too short,
 * loading, failed, no matches). It stays mounted while the list is open, so screen readers
 * announce each change politely; it is empty while options are ready.
 */
export function AutocompleteStatus({
  status,
  hasOptions,
  minCharsText,
  loadingText,
  errorText,
  emptyText,
}: AutocompleteStatusProps) {
  const messages: Record<AsyncOptionsStatus, string> = {
    short: minCharsText,
    loading: loadingText,
    error: errorText,
    empty: emptyText,
    ready: "",
  };

  return (
    <div
      role="status"
      className={autocompleteStatusVariants({
        tone: status === "error" ? "error" : "muted",
        alone: !hasOptions,
      })}
    >
      {messages[status]}
    </div>
  );
}
