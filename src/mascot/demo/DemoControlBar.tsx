import { useState } from "react";
import { Button } from "../../components/Button/Button";
import { Text } from "../../components/Text/Text";
import { MASCOT_STATES, type MascotCommandResult, type MascotState } from "../engine/types";
import { useMascotRuntime } from "../useMascotRuntime";
import { DemoFrameReadout } from "./DemoFrameReadout";
import { DEMO_COMMANDS, DEMO_LINES, DEMO_REFUSALS, describeResult } from "./demoScript";

export interface DemoControlBarProps {
  state: MascotState;
  onStateChange: (state: MascotState) => void;
}

/** Every command (accepted and refused), say, the seven states and the frame readout. */
export function DemoControlBar({ state, onStateChange }: DemoControlBarProps) {
  // The runtime, not only the command API: the free drop spot reads its layout.
  const mascot = useMascotRuntime();
  const [last, setLast] = useState("none");
  const [line, setLine] = useState(0);

  const track = (label: string, command: Promise<MascotCommandResult>): void => {
    setLast(`${label} …`);
    void command.then((result) => setLast(`${label} → ${describeResult(result)}`));
  };

  return (
    <section aria-label="Mascot controls" className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Text as="span" variant="label" tone="muted">
          Commands
        </Text>
        {DEMO_COMMANDS.map((command) => (
          <Button
            key={command.label}
            size="xs"
            variant="secondary"
            onClick={() => track(command.label, command.run(mascot))}
          >
            {command.label}
          </Button>
        ))}
        <Button
          size="xs"
          variant="secondary"
          onClick={() => {
            track("say(…)", mascot.say(DEMO_LINES[line]));
            setLine((line + 1) % DEMO_LINES.length);
          }}
        >
          say(…)
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Text as="span" variant="label" tone="muted">
          Refusals
        </Text>
        {DEMO_REFUSALS.map((command) => (
          <Button
            key={command.label}
            size="xs"
            variant="secondary"
            onClick={() => track(command.label, command.run(mascot))}
          >
            {command.label}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Text as="span" variant="label" tone="muted">
            States
          </Text>
          {MASCOT_STATES.map((mood) => (
            <Button
              key={mood}
              size="xs"
              variant="ghost"
              pressed={mood === state}
              onClick={() => onStateChange(mood)}
            >
              {mood}
            </Button>
          ))}
        </div>
        <Text as="span" variant="caption" tone="muted" data-testid="mascot-last-command">
          last: {last}
        </Text>
      </div>
      <DemoFrameReadout />
    </section>
  );
}
