import { useMemo, useState } from "react";
import type { ActionMenuEntry } from "../../components/ActionMenu/actionMenuTypes";
import { AssistantLayer } from "../../components/AssistantLayer/AssistantLayer";
import { Button } from "../../components/Button/Button";
import { Card } from "../../components/Card/Card";
import { ContextMenu, type ContextMenuPoint } from "../../components/ContextMenu/ContextMenu";
import { Text } from "../../components/Text/Text";
import { MascotHome } from "../MascotHome";
import { MascotStage } from "../MascotStage";
import type { MascotMenuSource, MascotSpot } from "../engine/types";
import { useMascot } from "../useMascot";
import { useMascotTarget } from "../useMascotTarget";
import { tradingDroneMascot } from "./tradingDroneMascot";

export interface TradingDroneAppDemoBodyProps {
  restSpot: MascotSpot | null;
  hidden: boolean;
  log: string;
  onRestSpotChange: (spot: MascotSpot | null) => void;
  onHiddenChange: (hidden: boolean) => void;
  onLog: (text: string) => void;
}

/** A sidebar with the home slot, a page with two targets, the stage and the menu. */
export function TradingDroneAppDemoBody({
  restSpot,
  hidden,
  log,
  onRestSpotChange,
  onHiddenChange,
  onLog,
}: TradingDroneAppDemoBodyProps) {
  const mascot = useMascot();
  const [menu, setMenu] = useState<ContextMenuPoint | null>(null);
  const [card, setCard] = useState(false);
  const buyRef = useMascotTarget("buy", { label: "Buy" });
  const keyRef = useMascotTarget("api-key", { label: "API key", secret: true });
  const openMenu = (point: ContextMenuPoint, source: MascotMenuSource = "context"): void => {
    setMenu((open) => open ?? point);
    onLog(`menu (${source})`);
  };
  const items = useMemo<readonly ActionMenuEntry[]>(() => {
    const entries: ActionMenuEntry[] = [
      {
        kind: "action",
        id: "card",
        label: card ? "Close card" : "Open card",
        onSelect: () => setCard(!card),
      },
    ];
    if (restSpot !== null) {
      entries.push({
        kind: "action",
        id: "home",
        label: "Back home",
        onSelect: () => onRestSpotChange(null),
      });
    }
    entries.push({
      kind: "action",
      id: "hide",
      label: hidden ? "Show drone" : "Hide drone",
      onSelect: () => onHiddenChange(!hidden),
    });
    return entries;
  }, [card, restSpot, hidden, onRestSpotChange, onHiddenChange]);
  return (
    <div className="flex min-h-screen">
      <aside className="flex w-56 flex-col justify-between p-3">
        <Text variant="body-sm" weight="semibold">
          Menu
        </Text>
        <div className="flex items-center gap-2">
          <MascotHome
            size="rail"
            badge={{ count: 2, attention: false }}
            ariaLabel="Assistant, 2 new"
            showIcon={hidden}
            expanded={card}
            onActivate={() => setCard(!card)}
            onMenu={(point) => openMenu(point)}
          />
          <Text variant="caption" tone="muted">
            Home slot
          </Text>
        </div>
      </aside>
      <main className="flex flex-1 flex-col gap-4 p-6">
        <Card>
          <div className="flex flex-col gap-3">
            <Text variant="body-sm">{log}</Text>
            <Text variant="caption" tone="muted">
              {card ? "Card open" : "Card closed"} · spot{" "}
              {restSpot === null ? "home" : `${restSpot.x.toFixed(2)}, ${restSpot.y.toFixed(2)}`}
            </Text>
            <div className="flex flex-wrap gap-2">
              <Button size="xs" variant="secondary" onClick={() => void mascot.pointAt("buy")}>
                pointAt(buy)
              </Button>
              <Button size="xs" variant="secondary" onClick={() => void mascot.pointAt("api-key")}>
                pointAt(api-key)
              </Button>
              <Button size="xs" variant="secondary" onClick={() => void mascot.goHome()}>
                goHome()
              </Button>
            </div>
          </div>
        </Card>
        <div className="flex gap-4">
          <div ref={buyRef}>
            <Button variant="primary">Buy</Button>
          </div>
          <div ref={keyRef}>
            <Button variant="secondary">API key</Button>
          </div>
        </div>
      </main>
      <AssistantLayer>
        <MascotStage
          mascot={tradingDroneMascot}
          onActivate={() => setCard(!card)}
          onMenu={openMenu}
          onDragEnd={(spot) => onLog(`dropped at ${spot.x.toFixed(2)}, ${spot.y.toFixed(2)}`)}
          onHoverEnd={() => setMenu(null)}
        />
      </AssistantLayer>
      <ContextMenu
        open={menu !== null}
        onOpenChange={(open) => {
          if (!open) setMenu(null);
        }}
        point={menu}
        items={items}
        label="Assistant"
      />
    </div>
  );
}
