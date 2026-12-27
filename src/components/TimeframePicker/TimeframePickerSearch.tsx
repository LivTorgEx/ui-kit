import type { KeyboardEvent } from "react";
import { Search } from "lucide-react";
import { InputGroup } from "../Field/InputGroup";
import { InputGroupAddon } from "../Field/InputGroupAddon";
import { TextField } from "../Field/TextField";
import { Icon } from "../Icon/Icon";

export interface TimeframePickerSearchProps {
  value: string;
  onChange: (value: string) => void;
  /** Placeholder and accessible name, for example "Search or add: 5m, 2h, 1D". */
  placeholder: string;
  /** Enter picks the highlighted chip; ArrowDown moves to the chips. */
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}

/** The menu's search field: filters the chips as the user types. */
export function TimeframePickerSearch({
  value,
  onChange,
  placeholder,
  onKeyDown,
}: TimeframePickerSearchProps) {
  return (
    <InputGroup>
      <InputGroupAddon aria-hidden="true">
        <Icon icon={Search} size="sm" tone="muted" />
      </InputGroupAddon>
      <TextField
        type="text"
        data-timeframe-search=""
        aria-label={placeholder}
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
      />
    </InputGroup>
  );
}
