import { Star } from "lucide-react";
import { Icon } from "../Icon/Icon";
import { SymbolPickerChipBar, type SymbolPickerChip } from "./SymbolPickerChipBar";
import type { SymbolPickerTypeTabsProps } from "./SymbolPickerTypeTabs";
import { symbolPickerChipLabelVariants } from "./symbolPickerVariants";

/**
 * The dialog's instrument type filter: the type tabs of the popover as chips, "Favorites"
 * (optional), "All" and one chip per instrument type.
 */
export function SymbolPickerTypeChips({
  instTypes,
  favorites,
  value,
  onChange,
}: SymbolPickerTypeTabsProps) {
  const chips: SymbolPickerChip[] = [
    ...(favorites
      ? [
          {
            key: "favorites",
            label: (
              <span className={symbolPickerChipLabelVariants()}>
                <Icon icon={Star} size="sm" tone="warning" />
                Favorites
              </span>
            ),
            selected: value.kind === "favorites",
            onSelect: () => onChange({ kind: "favorites" }),
          },
        ]
      : []),
    {
      key: "all",
      label: "All",
      selected: value.kind === "all",
      onSelect: () => onChange({ kind: "all" }),
    },
    ...instTypes.map((instType) => ({
      key: `type:${instType.value}`,
      label: instType.label,
      selected: value.kind === "type" && value.value === instType.value,
      onSelect: () => onChange({ kind: "type", value: instType.value }),
    })),
  ];

  return <SymbolPickerChipBar ariaLabel="Instrument type" chips={chips} />;
}
