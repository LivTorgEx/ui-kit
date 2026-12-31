import { PasswordField } from "../../components/Field/PasswordField";
import { MascotTarget } from "./MascotTarget";

/** Registered as secret: refused for press and drag, never stood on; pointing is allowed. */
export function DemoApiKeyField() {
  return (
    <MascotTarget id="api-key" secret>
      <PasswordField
        id="mascot-core-api-key"
        label="API key"
        variant="trading"
        autoComplete="off"
        placeholder="Paste your exchange API key"
        hint="Secret: the mascot never touches it."
      />
    </MascotTarget>
  );
}
