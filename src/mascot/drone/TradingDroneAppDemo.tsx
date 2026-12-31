import { useCallback, useState } from "react";
import { MascotProvider } from "../MascotProvider";
import type { MascotEvent, MascotLabels, MascotSpot } from "../engine/types";
import { TradingDroneAppDemoBody } from "./TradingDroneAppDemoBody";

const LABELS: MascotLabels = {
  speech: "Assistant",
  alert: "Alert",
  thought: "Analyzing",
  thinking: "Analyzing the market",
  standby: "Standby",
  standbyLine: "Standby",
  secretRefused: "That field is secret. I never touch it.",
};

/** The drone as the app's assistant (home mode): the home slot, drag anywhere, the menu. */
export function TradingDroneAppDemo() {
  const [restSpot, setRestSpot] = useState<MascotSpot | null>(null);
  const [hidden, setHidden] = useState(false);
  const [log, setLog] = useState("Hover, right-click or long-press the drone for the menu.");
  const onEvent = useCallback((event: MascotEvent) => {
    if (event.type === "command")
      setLog(`${event.command} → ${event.result.ok ? "ok" : event.result.reason}`);
  }, []);
  return (
    <MascotProvider
      state="idle"
      labels={LABELS}
      restSpot={restSpot}
      hidden={hidden}
      onRestSpotChange={setRestSpot}
      onEvent={onEvent}
    >
      <TradingDroneAppDemoBody
        restSpot={restSpot}
        hidden={hidden}
        log={log}
        onRestSpotChange={setRestSpot}
        onHiddenChange={setHidden}
        onLog={setLog}
      />
    </MascotProvider>
  );
}
