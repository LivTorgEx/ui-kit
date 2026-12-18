import type { Meta, StoryObj } from "@storybook/react-vite";
import { Text } from "../../components/Text/Text";
import { RiskGauge, type RiskGaugeLevel } from "./RiskGauge";

const levels: readonly { level: RiskGaugeLevel; value: string }[] = [
  { level: "low", value: "1,786%" },
  { level: "medium", value: "254.10%" },
  { level: "high", value: "118.32%" },
  { level: "critical", value: "100.00%" },
];

const meta: Meta<typeof RiskGauge> = {
  title: "Icons/RiskGauge",
  component: RiskGauge,
  tags: ["autodocs"],
  argTypes: {
    level: { control: "select", options: levels.map((entry) => entry.level) },
    size: { control: "select", options: ["sm", "md"] },
  },
};

export default meta;
type Story = StoryObj<typeof RiskGauge>;

export const Default: Story = {
  args: { level: "low", label: "Low risk" },
};

export const AllLevels: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      {levels.map((entry) => (
        <RiskGauge key={entry.level} {...args} level={entry.level} label={`${entry.level} risk`} />
      ))}
    </div>
  ),
};

export const Medium: Story = {
  ...AllLevels,
  args: { size: "md" },
};

/** Inline before the value it rates, as in an account margin ratio. */
export const WithValue: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      {levels.map((entry) => (
        <span key={entry.level} className="inline-flex items-center gap-1">
          <RiskGauge
            level={entry.level}
            label={`Margin ratio ${entry.value}, ${entry.level} risk`}
          />
          <Text
            as="span"
            variant="caption"
            weight="semibold"
            tone={
              entry.level === "low" ? "positive" : entry.level === "medium" ? "warning" : "negative"
            }
          >
            {entry.value}
          </Text>
        </span>
      ))}
    </div>
  ),
};
