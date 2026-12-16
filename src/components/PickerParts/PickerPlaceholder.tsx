import { Text } from "../Text/Text";

export interface PickerPlaceholderProps {
  /** Muted trigger text, for example "Select market". */
  text: string;
}

/** The trigger's one muted line without a selection. */
export function PickerPlaceholder({ text }: PickerPlaceholderProps) {
  return (
    <Text as="span" variant="body-sm" tone="muted" truncate>
      {text}
    </Text>
  );
}
