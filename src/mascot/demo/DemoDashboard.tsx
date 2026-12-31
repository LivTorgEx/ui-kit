import { DemoAccountCard } from "./DemoAccountCard";
import { DemoControlBar } from "./DemoControlBar";
import { DemoEventLog } from "./DemoEventLog";
import { DemoHeader } from "./DemoHeader";
import { DemoMarketCard } from "./DemoMarketCard";
import { DemoPositionBoard } from "./DemoPositionBoard";
import type { DemoLogEntry, DemoSource } from "./demoScript";
import type { MascotState } from "../engine/types";

export interface DemoDashboardProps {
  mascotLabel: string;
  state: MascotState;
  onStateChange: (state: MascotState) => void;
  log: readonly DemoLogEntry[];
  onLog: (text: string) => void;
}

/**
 * The trading dashboard every mascot story uses. At 1440×900 every target (the positions board
 * and its drop zones included) fits the viewport without scrolling, and the floor strip below
 * the cards stays free page space for the mascot to park, land and rest on.
 */
export function DemoDashboard({
  mascotLabel,
  state,
  onStateChange,
  log,
  onLog,
}: DemoDashboardProps) {
  const order = (side: "Buy" | "Sell", source: DemoSource): void => {
    onLog(
      `${side} order sent (${source === "mascot" ? "pressed by the mascot" : "clicked by you"})`,
    );
  };
  return (
    <div className="flex min-h-screen flex-col gap-3 p-4">
      <DemoHeader
        mascotLabel={mascotLabel}
        onDeposit={(source) =>
          onLog(
            `Deposit opened (${source === "mascot" ? "pressed by the mascot" : "clicked by you"})`,
          )
        }
      />
      <DemoControlBar state={state} onStateChange={onStateChange} />
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DemoMarketCard onOrder={order} />
        </div>
        <DemoAccountCard />
        <div className="lg:col-span-2">
          <DemoPositionBoard />
        </div>
        <DemoEventLog entries={log} />
      </div>
    </div>
  );
}
