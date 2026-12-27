import type { CSSProperties, MouseEvent } from "react";
import { Check, ChevronDown, Ellipsis, Star } from "lucide-react";
import { ActionMenu } from "../ActionMenu/ActionMenu";
import { Badge } from "../Badge/Badge";
import { Button } from "../Button/Button";
import { Icon } from "../Icon/Icon";
import type { PickerColumn } from "../PickerParts/pickerOptions";
import {
  pickerCheckVariants,
  pickerColumnVariants,
  pickerRowVariants,
} from "../PickerParts/pickerVariants";
import { Text } from "../Text/Text";
import type { SymbolPickerDialogRowContent } from "./symbolPickerDialogContent";
import {
  symbolPickerDialogColumnVariants,
  symbolPickerDialogDetailsVariants,
  symbolPickerDialogLabelVariants,
  symbolPickerMoreButtonVariants,
  symbolPickerMoreChevronVariants,
} from "./symbolPickerVariants";

export interface SymbolPickerDialogRowProps {
  /** Element id, for the search field's `aria-activedescendant`. */
  id: string;
  /** Position and height in the virtual list. */
  style: CSSProperties;
  /** The keyboard-highlighted row. */
  active: boolean;
  onSelect: () => void;
  content: SymbolPickerDialogRowContent;
  /** The list has a star column (rows without a star keep its space empty). */
  stars: boolean;
  columns: readonly PickerColumn[];
  /** The list has a "More" menu column (rows without actions keep its space empty). */
  actionColumn: boolean;
}

/** Keeps a click on a row's own buttons from selecting the row. */
function stopRowEvent(event: MouseEvent<HTMLElement>) {
  event.stopPropagation();
}

/**
 * One market of the symbol-search dialog: the optional star, the label over the description and
 * the instrument type tag, the caller cells, the provider, the "+N" button that lists the same
 * market on other providers, the optional "More" menu and the selected check.
 */
export function SymbolPickerDialogRow({
  id,
  style,
  active,
  onSelect,
  content,
  stars,
  columns,
  actionColumn,
}: SymbolPickerDialogRowProps) {
  const {
    title,
    description,
    tag,
    provider,
    ariaLabel,
    selected,
    disabled = false,
    muted = false,
    nested,
    favorite,
    cells,
    noCells = false,
    more,
    actions,
  } = content;

  return (
    <div
      id={id}
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      aria-label={ariaLabel}
      style={style}
      className={pickerRowVariants({ active, disabled })}
      onClick={disabled ? undefined : onSelect}
    >
      {stars ? (
        <span className={pickerColumnVariants({ column: "star" })}>
          {favorite ? (
            <Button
              type="button"
              variant="icon-ghost"
              size="xs"
              tabIndex={-1}
              aria-label={favorite.ariaLabel}
              aria-pressed={favorite.active}
              onClick={(event) => {
                stopRowEvent(event);
                favorite.onToggle();
              }}
            >
              <Icon icon={Star} size="sm" tone={favorite.active ? "warning" : "subtle"} />
            </Button>
          ) : null}
        </span>
      ) : null}
      <span className={symbolPickerDialogLabelVariants({ nested })}>
        <Text
          as="span"
          variant="body-sm"
          leading="tight"
          tone={muted ? "muted" : "default"}
          weight="medium"
          truncate
        >
          {title}
        </Text>
        {description || tag ? (
          <span className={symbolPickerDialogDetailsVariants()}>
            {description ? (
              <Text as="span" variant="caption" leading="tight" tone="muted" truncate>
                {description}
              </Text>
            ) : null}
            {tag ? <Badge variant="neutral">{tag}</Badge> : null}
          </span>
        ) : null}
      </span>
      {noCells
        ? null
        : columns.map((column) => {
            const cell = cells?.[column.id];
            return (
              <Text
                key={column.id}
                as="span"
                variant="caption"
                tone={cell ? (cell.tone ?? "default") : "muted"}
                align="right"
                truncate
                className={pickerColumnVariants({ column: "cell" })}
              >
                {cell ? cell.display : "—"}
              </Text>
            );
          })}
      <Text
        as="span"
        variant="caption"
        tone="muted"
        align="right"
        truncate
        className={symbolPickerDialogColumnVariants({ column: "provider" })}
      >
        {provider}
      </Text>
      <span className={symbolPickerDialogColumnVariants({ column: "more" })}>
        {more ? (
          <Button
            type="button"
            variant="secondary"
            size="xs"
            tabIndex={-1}
            aria-expanded={more.expanded}
            aria-label={more.ariaLabel}
            className={symbolPickerMoreButtonVariants()}
            onClick={(event) => {
              stopRowEvent(event);
              more.onToggle();
            }}
          >
            +{more.count}
            <ChevronDown
              aria-hidden="true"
              size={12}
              className={symbolPickerMoreChevronVariants({ expanded: more.expanded })}
            />
          </Button>
        ) : null}
      </span>
      {actionColumn ? (
        <span
          className={symbolPickerDialogColumnVariants({ column: "actions" })}
          onClick={stopRowEvent}
          onMouseDown={stopRowEvent}
        >
          {actions.length ? (
            <ActionMenu
              items={actions}
              label={`Actions for ${title}`}
              size="compact"
              renderTrigger={() => (
                <Button
                  type="button"
                  variant="icon-ghost"
                  size="xs"
                  tabIndex={-1}
                  aria-label={`More actions for ${title}`}
                >
                  <Ellipsis aria-hidden="true" size={14} />
                </Button>
              )}
            />
          ) : null}
        </span>
      ) : null}
      <Icon icon={Check} size="sm" tone="positive" className={pickerCheckVariants({ selected })} />
    </div>
  );
}
