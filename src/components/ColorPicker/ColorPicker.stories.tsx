import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { PaintBucket, Pencil, Type } from "lucide-react";
import { Text } from "../Text/Text";
import { ColorPicker, ColorPickerPanel, type ColorPickerValue } from "./ColorPicker";

/**
 * Colour picker for user colours (drawings, chart styles). The popover holds the kit palette
 * (a radio group: arrows move and pick), the current colour with a hex field for a custom
 * colour, and an opacity slider in percent. The value is `{color: "#rrggbb", opacity: 0..1}`.
 */
const meta: Meta<typeof ColorPicker> = {
  title: "Components/ColorPicker",
  component: ColorPicker,
  tags: ["autodocs"],
  argTypes: {
    value: { control: false },
    onChange: { control: false },
    palette: { control: false },
    icon: { control: false },
    size: { control: "select", options: ["xs", "sm", "md"] },
    disabled: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof ColorPicker>;

function shownText(value: ColorPickerValue): string {
  return `${value.color}, opacity ${Math.round(value.opacity * 100)}%`;
}

/** A swatch trigger; the popover opens on click. */
export const Default: Story = {
  render: function DefaultStory() {
    const [value, setValue] = useState<ColorPickerValue>({ color: "#3b82f6", opacity: 1 });
    return (
      <div className="flex items-center gap-3">
        <ColorPicker ariaLabel="Line color" value={value} onChange={setValue} />
        <Text variant="caption" tone="muted">
          {shownText(value)}
        </Text>
      </div>
    );
  },
};

/** Open on mount: the palette with the selected swatch, the hex field and the opacity slider. */
export const Open: Story = {
  render: function OpenStory() {
    const [value, setValue] = useState<ColorPickerValue>({ color: "#ef4444", opacity: 0.8 });
    return (
      <div className="flex min-h-96 items-start gap-3">
        <ColorPicker ariaLabel="Line color" value={value} onChange={setValue} defaultOpen />
        <Text variant="caption" tone="muted">
          {shownText(value)}
        </Text>
      </div>
    );
  },
};

/**
 * `onOpenChange`: the host previews every pick (an opacity drag gives many) and keeps only the
 * last one when the popover closes, for example as one undo step.
 */
export const SaveOnClose: Story = {
  render: function SaveOnCloseStory() {
    const [saved, setSaved] = useState<ColorPickerValue>({ color: "#3b82f6", opacity: 1 });
    const [picked, setPicked] = useState<ColorPickerValue | null>(null);
    const [saves, setSaves] = useState(0);
    return (
      <div className="flex items-center gap-3">
        <ColorPicker
          ariaLabel="Line color"
          value={picked ?? saved}
          onChange={setPicked}
          onOpenChange={(open) => {
            if (!open && picked !== null) {
              setSaved(picked);
              setSaves((count) => count + 1);
            }
            if (!open) {
              setPicked(null);
            }
          }}
        />
        <Text variant="caption" tone="muted">
          {`Preview ${shownText(picked ?? saved)}; saved ${saves} times`}
        </Text>
      </div>
    );
  },
};

/** A colour outside the palette (typed in the hex field): no swatch is selected. */
export const CustomColor: Story = {
  render: function CustomColorStory() {
    const [value, setValue] = useState<ColorPickerValue>({ color: "#1d6f42", opacity: 0.4 });
    return (
      <div className="flex flex-col gap-3">
        <ColorPickerPanel ariaLabel="Fill color" value={value} onChange={setValue} />
        <Text variant="caption" tone="muted">
          {shownText(value)}
        </Text>
      </div>
    );
  },
};

/** The panel without the popover, for example inside a settings row that is already a menu. */
export const Panel: Story = {
  render: function PanelStory() {
    const [value, setValue] = useState<ColorPickerValue>({ color: "#14b8a6", opacity: 1 });
    return (
      <div className="flex flex-col gap-3">
        <ColorPickerPanel ariaLabel="Text color" value={value} onChange={setValue} />
        <Text variant="caption" tone="muted">
          {shownText(value)}
        </Text>
      </div>
    );
  },
};

/** Toolbar triggers: the icon over a bar in the current colour (line, fill, text). */
export const ToolbarIcons: Story = {
  render: function ToolbarIconsStory() {
    const [line, setLine] = useState<ColorPickerValue>({ color: "#3b82f6", opacity: 1 });
    const [fill, setFill] = useState<ColorPickerValue>({ color: "#22c55e", opacity: 0.25 });
    const [text, setText] = useState<ColorPickerValue>({ color: "#ffffff", opacity: 1 });
    return (
      <div className="flex items-center gap-1">
        <ColorPicker
          ariaLabel="Line color"
          icon={<Pencil className="h-3.5 w-3.5" />}
          size="xs"
          value={line}
          onChange={setLine}
        />
        <ColorPicker
          ariaLabel="Fill color"
          icon={<PaintBucket className="h-3.5 w-3.5" />}
          size="xs"
          value={fill}
          onChange={setFill}
        />
        <ColorPicker
          ariaLabel="Text color"
          icon={<Type className="h-3.5 w-3.5" />}
          size="xs"
          value={text}
          onChange={setText}
        />
      </div>
    );
  },
};

/** Trigger sizes and the disabled state. */
export const SizesAndDisabled: Story = {
  render: function SizesStory() {
    const [value, setValue] = useState<ColorPickerValue>({ color: "#a855f7", opacity: 0.6 });
    return (
      <div className="flex items-center gap-3">
        <ColorPicker ariaLabel="Color xs" size="xs" value={value} onChange={setValue} />
        <ColorPicker ariaLabel="Color sm" size="sm" value={value} onChange={setValue} />
        <ColorPicker ariaLabel="Color md" size="md" value={value} onChange={setValue} />
        <ColorPicker ariaLabel="Color disabled" value={value} onChange={setValue} disabled />
      </div>
    );
  },
};
