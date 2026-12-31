import { Card } from "../../components/Card/Card";
import { Text } from "../../components/Text/Text";

export interface DemoDropZoneProps {
  label: string;
}

/** One drop zone of the positions board: its grid cell's width, 144 px tall. */
export function DemoDropZone({ label }: DemoDropZoneProps) {
  return (
    <Card className="h-36">
      <Text variant="caption" tone="muted" align="right">
        {label}
      </Text>
    </Card>
  );
}
