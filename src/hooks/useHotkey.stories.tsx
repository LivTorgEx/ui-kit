import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "../components/Checkbox/Checkbox";
import { Input } from "../components/Input/Input";
import { Kbd } from "../components/Kbd/Kbd";
import { Text } from "../components/Text/Text";
import { useHotkey } from "./useHotkey";

interface HotkeyDemoProps {
  /** Turns the single-key shortcuts ("j", "k", "?") on or off. */
  singleKeys: boolean;
}

function HotkeyDemo({ singleKeys }: HotkeyDemoProps) {
  const [log, setLog] = useState<readonly string[]>([]);
  const record = (entry: string) => setLog((current) => [entry, ...current].slice(0, 5));

  useHotkey(
    "mod+k",
    (event) => {
      event.preventDefault();
      record("mod+k: open search");
    },
    { allowInInputs: true },
  );
  useHotkey("j", () => record("j: next item"), { enabled: singleKeys });
  useHotkey("k", () => record("k: previous item"), { enabled: singleKeys });
  useHotkey("?", () => record("?: show shortcuts"), { enabled: singleKeys });

  return (
    <div className="flex max-w-md flex-col gap-4">
      <Text variant="body-sm" tone="muted">
        Press <Kbd>Ctrl</Kbd> <Kbd>K</Kbd> (<Kbd>Cmd</Kbd> <Kbd>K</Kbd> on Apple platforms), or{" "}
        <Kbd>j</Kbd>, <Kbd>k</Kbd> and <Kbd>?</Kbd> outside the field. Single keys never fire while
        typing in the field; the combination does (`allowInInputs`).
      </Text>
      <Input label="Text field" placeholder="Type here" />
      <ol aria-label="Shortcuts pressed" className="flex flex-col gap-1">
        {log.length === 0 ? (
          <li>
            <Text as="span" variant="caption" tone="muted">
              No shortcut pressed yet.
            </Text>
          </li>
        ) : (
          log.map((entry, index) => (
            <li key={`${index}-${entry}`}>
              <Text as="span" variant="caption">
                {entry}
              </Text>
            </li>
          ))
        )}
      </ol>
    </div>
  );
}

/**
 * `useHotkey(combo, handler, { enabled, allowInInputs })` listens for one key combination on the
 * document. Single-key shortcuts skip text fields, selects and editable content, and can be
 * turned off (`enabled: false`), as WCAG 2.1.4 asks.
 */
const meta: Meta<typeof HotkeyDemo> = {
  title: "Hooks/useHotkey",
  component: HotkeyDemo,
  tags: ["autodocs"],
  argTypes: {
    singleKeys: { control: "boolean" },
  },
  args: {
    singleKeys: true,
  },
};

export default meta;
type Story = StoryObj<typeof HotkeyDemo>;

export const Default: Story = {};

/** A user setting that turns single-key shortcuts off; "mod+k" keeps working. */
export const SingleKeysSetting: Story = {
  render: function SingleKeysSettingStory() {
    const [singleKeys, setSingleKeys] = useState(true);
    return (
      <div className="flex flex-col gap-4">
        <label className="flex items-center gap-2">
          <Checkbox
            checked={singleKeys}
            onChange={(event) => setSingleKeys(event.target.checked)}
          />
          <Text as="span" variant="body-sm">
            Single-key shortcuts
          </Text>
        </label>
        <HotkeyDemo singleKeys={singleKeys} />
      </div>
    );
  },
};
