import type { Meta, StoryObj } from "@storybook/react-vite";
import { Text } from "../Text/Text";
import { Kbd } from "./Kbd";

/** One keyboard key for shortcut hints. A combination is a row of keys. */
const meta: Meta<typeof Kbd> = {
  title: "Components/Kbd",
  component: Kbd,
  tags: ["autodocs"],
  argTypes: {
    children: { control: "text" },
  },
  args: {
    children: "K",
  },
};

export default meta;
type Story = StoryObj<typeof Kbd>;

export const Default: Story = {};

/** Combinations and hint rows, as in a dialog footer or a shortcut list. */
export const Hints: Story = {
  render: () => (
    <dl className="grid max-w-sm grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2">
      <dt className="flex items-center gap-1">
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </dt>
      <dd>
        <Text as="span" variant="body-sm" tone="muted">
          Open search
        </Text>
      </dd>
      <dt className="flex items-center gap-1">
        <Kbd>/</Kbd>
      </dt>
      <dd>
        <Text as="span" variant="body-sm" tone="muted">
          Focus the search field
        </Text>
      </dd>
      <dt className="flex items-center gap-1">
        <Kbd>?</Kbd>
      </dt>
      <dd>
        <Text as="span" variant="body-sm" tone="muted">
          Show shortcuts
        </Text>
      </dd>
      <dt className="flex items-center gap-1">
        <Kbd>Esc</Kbd>
      </dt>
      <dd>
        <Text as="span" variant="body-sm" tone="muted">
          Close the dialog
        </Text>
      </dd>
    </dl>
  ),
};
