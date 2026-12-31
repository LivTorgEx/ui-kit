import { Card } from "../../components/Card/Card";
import { Text } from "../../components/Text/Text";
import type { DemoLogEntry } from "./demoScript";

export interface DemoEventLogProps {
  entries: readonly DemoLogEntry[];
}

/** Newest first: command results, app callbacks, gestures and standby changes. */
export function DemoEventLog({ entries }: DemoEventLogProps) {
  return (
    <Card>
      <div className="flex flex-col gap-3">
        <Text variant="body-sm" tone="muted" weight="medium">
          Event log · newest first
        </Text>
        <ol
          aria-label="Mascot events"
          className="flex max-h-28 flex-col gap-1 overflow-y-auto"
          data-testid="mascot-event-log"
        >
          {entries.length === 0 ? (
            <li>
              <Text as="span" variant="caption" tone="muted">
                No events yet.
              </Text>
            </li>
          ) : (
            entries.map((entry) => (
              <li key={entry.id}>
                <Text as="span" variant="caption" tone="muted">
                  {entry.text}
                </Text>
              </li>
            ))
          )}
        </ol>
      </div>
    </Card>
  );
}
