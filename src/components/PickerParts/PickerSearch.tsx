import type { KeyboardEvent, RefObject } from "react";
import { Search, X } from "lucide-react";
import { InputGroup } from "../Field/InputGroup";
import { InputGroupAddon } from "../Field/InputGroupAddon";
import { TextField } from "../Field/TextField";
import { Icon } from "../Icon/Icon";

export interface PickerSearchProps {
  inputRef: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (value: string) => void;
  /** Placeholder and accessible name, for example "Search markets". */
  placeholder: string;
  /** Id of the listbox the field controls. */
  listboxId: string;
  /** Id of the highlighted row, for `aria-activedescendant`. */
  activeId: string | undefined;
  /** List keys: arrows, Home, End and Enter. */
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}

/**
 * The picker search field: a combobox over the option list with a search icon and a clear
 * button. Focus stays here while the arrow keys move through the list.
 */
export function PickerSearch({
  inputRef,
  value,
  onChange,
  placeholder,
  listboxId,
  activeId,
  onKeyDown,
}: PickerSearchProps) {
  return (
    <div className="border-b border-gray-200 p-2 dark:border-gray-800">
      <InputGroup>
        <InputGroupAddon aria-hidden="true">
          <Icon icon={Search} size="sm" tone="muted" />
        </InputGroupAddon>
        <TextField
          ref={inputRef}
          autoFocus
          type="text"
          role="combobox"
          aria-label={placeholder}
          aria-expanded={true}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
        />
        {value ? (
          <InputGroupAddon
            position="end"
            aria-label="Clear search"
            onClick={() => {
              onChange("");
              inputRef.current?.focus();
            }}
          >
            <Icon icon={X} size="sm" tone="muted" />
          </InputGroupAddon>
        ) : null}
      </InputGroup>
    </div>
  );
}
