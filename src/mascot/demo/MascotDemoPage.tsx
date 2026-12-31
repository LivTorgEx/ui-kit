import { useCallback, useRef, useState } from "react";
import type { MascotDefinition } from "../engine/characterTypes";
import type { MascotEvent, MascotLabels, MascotState } from "../engine/types";
import { MascotProvider } from "../MascotProvider";
import { MascotStage } from "../MascotStage";
import { DemoDashboard } from "./DemoDashboard";
import { describeEvent, type DemoLogEntry } from "./demoScript";

export interface MascotDemoPageProps {
  /** The mascot under test; every mascot's story renders this same page. */
  mascot: MascotDefinition;
  initialState?: MascotState;
}

const LOG_SIZE = 10;

const LABELS: MascotLabels = {
  speech: "ASSIST",
  alert: "ALERT",
  thought: "ANALYZING",
  thinking: "Analyzing the market",
  standby: "STANDBY",
  standbyLine: "Standby",
  secretRefused: "That field is secret. I never touch it.",
};

const NO_OP = (): void => undefined;

/**
 * The shared mascot test page (free mode): a trading dashboard, a control bar, the readout and a
 * log.
 */
export function MascotDemoPage({ mascot, initialState = "idle" }: MascotDemoPageProps) {
  const [state, setState] = useState<MascotState>(initialState);
  const [log, setLog] = useState<readonly DemoLogEntry[]>([]);
  const serial = useRef(0);
  const addLog = useCallback((text: string) => {
    serial.current += 1;
    const entry = { id: serial.current, text };
    setLog((entries) => [entry, ...entries].slice(0, LOG_SIZE));
  }, []);
  const onEvent = useCallback((event: MascotEvent) => addLog(describeEvent(event)), [addLog]);
  return (
    <MascotProvider
      mode="free"
      state={state}
      labels={LABELS}
      restSpot={null}
      hidden={false}
      onRestSpotChange={NO_OP}
      onEvent={onEvent}
    >
      <DemoDashboard
        mascotLabel={mascot.label}
        state={state}
        onStateChange={setState}
        log={log}
        onLog={addLog}
      />
      <MascotStage mascot={mascot} onActivate={NO_OP} onMenu={NO_OP} onDragEnd={NO_OP} />
    </MascotProvider>
  );
}
