import { useState } from "react";
import { Card } from "../../components/Card/Card";
import { Text } from "../../components/Text/Text";
import { MascotTarget } from "./MascotTarget";
import { DemoDropZone } from "./DemoDropZone";
import { DemoPositionCard } from "./DemoPositionCard";

const START = { left: 12, top: 12 };

/**
 * Two registered drop zones and the draggable position card. The zones (144 px) are taller than
 * the card (about 120 px), so a card dropped on a zone stays inside it; on a narrow screen they
 * stack.
 */
export function DemoPositionBoard() {
  const [position, setPosition] = useState(START);
  return (
    <Card>
      <div className="flex flex-col gap-3">
        <Text variant="body-sm" tone="muted" weight="medium">
          Positions board
        </Text>
        <div className="relative">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <MascotTarget id="slot-a">
              <DemoDropZone label="Zone A" />
            </MascotTarget>
            <MascotTarget id="slot-b">
              <DemoDropZone label="Zone B" />
            </MascotTarget>
          </div>
          <DemoPositionCard
            left={position.left}
            top={position.top}
            onMove={(dx, dy) => setPosition((p) => ({ left: p.left + dx, top: p.top + dy }))}
          />
        </div>
      </div>
    </Card>
  );
}
