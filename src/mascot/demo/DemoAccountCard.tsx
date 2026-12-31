import { Card } from "../../components/Card/Card";
import { StatTile } from "../../components/StatTile/StatTile";
import { Text } from "../../components/Text/Text";
import { MascotTarget } from "./MascotTarget";
import { DemoApiKeyField } from "./DemoApiKeyField";

/** Account summary (a platform) with the secret API-key field. */
export function DemoAccountCard() {
  return (
    <MascotTarget id="account">
      <Card>
        <div className="flex flex-col gap-3">
          <Text variant="body-sm" tone="muted" weight="medium">
            Account
          </Text>
          <div className="grid grid-cols-2 gap-3">
            <StatTile label="Equity · USDT" value="12,480.20" />
            <StatTile label="Unrealized PnL" value="+312.40" variant="profit" />
          </div>
          <DemoApiKeyField />
        </div>
      </Card>
    </MascotTarget>
  );
}
