import { Button } from "../../components/Button/Button";
import { Card } from "../../components/Card/Card";
import { StatTile } from "../../components/StatTile/StatTile";
import { Text } from "../../components/Text/Text";
import { MascotTarget } from "./MascotTarget";
import type { DemoSource } from "./demoScript";

export interface DemoMarketCardProps {
  onOrder: (side: "Buy" | "Sell", source: DemoSource) => void;
}

/** Market stats (a platform, not pressable) with the pressable Buy and Sell buttons. */
export function DemoMarketCard({ onOrder }: DemoMarketCardProps) {
  return (
    <MascotTarget id="market">
      <Card>
        <div className="flex flex-col gap-3">
          <Text variant="body-sm" tone="muted" weight="medium">
            Market · BTC-USDT perpetual swap
          </Text>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatTile
              label="Mark price"
              value="97,412.5"
              trend={{ direction: "up", value: "2.41%", sentiment: "positive" }}
            />
            <StatTile label="24h volume" value="1.82B USDT" />
            <StatTile
              label="Funding"
              value="0.0100%"
              variant="highlight"
              description="Next in 02:14:09"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <MascotTarget id="buy" onPress={() => onOrder("Buy", "mascot")}>
              <Button className="w-full" onClick={() => onOrder("Buy", "user")}>
                Buy / Long
              </Button>
            </MascotTarget>
            <MascotTarget id="sell" onPress={() => onOrder("Sell", "mascot")}>
              <Button className="w-full" variant="sell" onClick={() => onOrder("Sell", "user")}>
                Sell / Short
              </Button>
            </MascotTarget>
          </div>
        </div>
      </Card>
    </MascotTarget>
  );
}
