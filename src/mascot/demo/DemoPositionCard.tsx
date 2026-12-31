import { Badge } from "../../components/Badge/Badge";
import { Card } from "../../components/Card/Card";
import { Text } from "../../components/Text/Text";
import { useDemoTarget } from "./useDemoTarget";

export interface DemoPositionCardProps {
  left: number;
  top: number;
  onMove: (dx: number, dy: number) => void;
}

/** The draggable card: the mascot moves it, the app commits the move in `onDragEnd`. */
export function DemoPositionCard({ left, top, onMove }: DemoPositionCardProps) {
  const ref = useDemoTarget("position", {
    draggable: true,
    onDragEnd: (end) => onMove(end.dx, end.dy),
  });
  return (
    <div
      ref={ref}
      className="absolute w-60"
      style={{ left, top }}
      data-testid="mascot-position-card"
      data-mascot-target="position"
    >
      <Card>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <Text variant="body-sm" weight="semibold">
              BTC-USDT
            </Text>
            <Badge variant="long">LONG</Badge>
          </div>
          <div className="flex items-center justify-between gap-2">
            <Text variant="caption" tone="muted">
              0.050 BTC · 10x
            </Text>
            <Text variant="metric" tone="positive">
              +12.40 USDT
            </Text>
          </div>
        </div>
      </Card>
    </div>
  );
}
