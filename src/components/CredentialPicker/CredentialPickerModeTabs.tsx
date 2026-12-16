import { PickerTabBar } from "../PickerParts/PickerTabBar";
import { Tab } from "../Tabs/Tab";
import { CREDENTIAL_PICKER_MODES, type CredentialPickerMode } from "./credentialPickerOptions";

export interface CredentialPickerModeTabsProps {
  /** The modes the options have, in tab order. */
  modes: readonly CredentialPickerMode[];
  /** The selected tab; `null` is "All". */
  value: CredentialPickerMode | null;
  onChange: (mode: CredentialPickerMode | null) => void;
}

/** The `CredentialPicker` mode tabs: "All", then "Live" and "Demo" when the options have them. */
export function CredentialPickerModeTabs({
  modes,
  value,
  onChange,
}: CredentialPickerModeTabsProps) {
  return (
    <PickerTabBar ariaLabel="Account mode">
      <Tab size="xs" selected={value === null} onClick={() => onChange(null)}>
        All
      </Tab>
      {CREDENTIAL_PICKER_MODES.filter((mode) => modes.includes(mode.value)).map((mode) => (
        <Tab
          key={mode.value}
          size="xs"
          selected={value === mode.value}
          onClick={() => onChange(mode.value)}
        >
          {mode.label}
        </Tab>
      ))}
    </PickerTabBar>
  );
}
