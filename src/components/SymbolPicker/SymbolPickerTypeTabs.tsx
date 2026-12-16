import { Star } from "lucide-react";
import { Icon } from "../Icon/Icon";
import { PickerTabBar } from "../PickerParts/PickerTabBar";
import { Tab } from "../Tabs/Tab";
import type { SymbolPickerFacetOption } from "./symbolPickerOptions";

/** The selected type tab. */
export type SymbolPickerTypeTab =
  | { kind: "favorites" }
  | { kind: "all" }
  | { kind: "type"; value: string };

export interface SymbolPickerTypeTabsProps {
  instTypes: readonly SymbolPickerFacetOption[];
  /** Show the leading "Favorites" tab. */
  favorites: boolean;
  /** The selected tab. */
  value: SymbolPickerTypeTab;
  onChange: (tab: SymbolPickerTypeTab) => void;
}

/** The `SymbolPicker` type tabs: "Favorites" (optional), "All" and one tab per instrument type. */
export function SymbolPickerTypeTabs({
  instTypes,
  favorites,
  value,
  onChange,
}: SymbolPickerTypeTabsProps) {
  return (
    <PickerTabBar ariaLabel="Instrument type">
      {favorites ? (
        <Tab
          size="xs"
          selected={value.kind === "favorites"}
          onClick={() => onChange({ kind: "favorites" })}
        >
          <span className="inline-flex items-center gap-1">
            <Icon icon={Star} size="sm" tone="warning" />
            Favorites
          </span>
        </Tab>
      ) : null}
      <Tab size="xs" selected={value.kind === "all"} onClick={() => onChange({ kind: "all" })}>
        All
      </Tab>
      {instTypes.map((instType) => (
        <Tab
          key={instType.value}
          size="xs"
          selected={value.kind === "type" && value.value === instType.value}
          onClick={() => onChange({ kind: "type", value: instType.value })}
        >
          {instType.label}
        </Tab>
      ))}
    </PickerTabBar>
  );
}
