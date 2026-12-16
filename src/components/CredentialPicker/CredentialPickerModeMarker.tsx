import { FlaskConical } from "lucide-react";
import { Icon } from "../Icon/Icon";
import type { CredentialPickerMode } from "./credentialPickerOptions";

export interface CredentialPickerModeMarkerProps {
  mode: CredentialPickerMode;
}

/** Marks a demo account before its name; live accounts carry no marker. */
export function CredentialPickerModeMarker({ mode }: CredentialPickerModeMarkerProps) {
  if (mode !== "demo") return null;
  return (
    <span title="Demo account" className="inline-flex shrink-0">
      <Icon icon={FlaskConical} size="sm" tone="muted" role="img" aria-label="Demo account" />
    </span>
  );
}
