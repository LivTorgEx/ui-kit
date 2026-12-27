import { PickerLines } from "../PickerParts/PickerLines";
import { PickerPlaceholder } from "../PickerParts/PickerPlaceholder";
import { PickerTriggerValues } from "../PickerParts/PickerTriggerValues";
import { pickerTriggerSideVariants } from "../PickerParts/pickerVariants";
import { CredentialPickerModeMarker } from "./CredentialPickerModeMarker";
import type { CredentialPickerTriggerContent } from "./credentialPickerTrigger";

export interface CredentialPickerSelectionProps {
  trigger: CredentialPickerTriggerContent;
  /** Line 2's details read first, and its labeled cells take the room left (`inline` layout). */
  detailsFirst: boolean;
}

/**
 * The trigger content: the muted placeholder line, or the two label lines (mode marker and name,
 * then the details) followed, in the `side` layout, by the value column.
 */
export function CredentialPickerSelection({
  trigger,
  detailsFirst,
}: CredentialPickerSelectionProps) {
  if (trigger.kind === "text") return <PickerPlaceholder text={trigger.text} />;
  const lines = (
    <PickerLines
      title={trigger.title}
      marker={trigger.mode ? <CredentialPickerModeMarker mode={trigger.mode} /> : undefined}
      details={trigger.details}
      detailCells={trigger.detailCells}
      detailsFirst={detailsFirst}
    />
  );
  if (!trigger.valueCells.length) return lines;
  return (
    <span className={pickerTriggerSideVariants()}>
      {lines}
      <PickerTriggerValues cells={trigger.valueCells} />
    </span>
  );
}
