import { Badge } from "../../components/Badge/Badge";
import { Button } from "../../components/Button/Button";
import { PageHeader } from "../../components/PageHeader/PageHeader";
import { MascotTarget } from "./MascotTarget";
import type { DemoSource } from "./demoScript";

export interface DemoHeaderProps {
  mascotLabel: string;
  onDeposit: (source: DemoSource) => void;
}

/** Page header (a platform) with the pressable Deposit button. */
export function DemoHeader({ mascotLabel, onDeposit }: DemoHeaderProps) {
  return (
    <MascotTarget id="header">
      <PageHeader
        title="BTC-USDT · Perpetual"
        description="Trading terminal demo · every mascot runs on this page"
        meta={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="active">Live</Badge>
            <Badge variant="neutral">SWAP · 10x</Badge>
            <Badge variant="neutral">{mascotLabel}</Badge>
          </div>
        }
        actions={
          <MascotTarget id="deposit" layout="inline" onPress={() => onDeposit("mascot")}>
            <Button variant="secondary" size="sm" onClick={() => onDeposit("user")}>
              Deposit
            </Button>
          </MascotTarget>
        }
      />
    </MascotTarget>
  );
}
