import type { ReactNode } from "react";
import { Pencil } from "lucide-react";
import { Button } from "../Button/Button";
import { Text } from "../Text/Text";
import { timeframePickerMenuHeaderVariants } from "./timeframePickerVariants";

export interface TimeframePickerMenuHeaderProps {
  /** The menu title, for example "Chart interval"; `undefined` shows only the pencil. */
  title?: ReactNode;
  /** Element id of the title, which names the menu. */
  titleId: string;
  /** The edit-list pencil; `null` hides it. */
  edit: { editing: boolean; onToggle: () => void } | null;
}

/** The menu's title row: the title, then the edit-list pencil that toggles edit mode. */
export function TimeframePickerMenuHeader({
  title,
  titleId,
  edit,
}: TimeframePickerMenuHeaderProps) {
  return (
    <div className={timeframePickerMenuHeaderVariants({ title: title !== undefined })}>
      {title === undefined ? null : (
        <Text as="div" id={titleId} variant="body-sm" weight="semibold" truncate>
          {title}
        </Text>
      )}
      {edit ? (
        <Button
          type="button"
          variant="icon-ghost"
          size="xs"
          aria-label="Edit list"
          pressed={edit.editing}
          title="Edit list"
          onClick={edit.onToggle}
        >
          <Pencil aria-hidden="true" size={14} />
        </Button>
      ) : null}
    </div>
  );
}
