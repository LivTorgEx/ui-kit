import { useRef, useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bot, History } from "lucide-react";
import { Button } from "../Button/Button";
import { CodeBlock } from "../CodeBlock/CodeBlock";
import { DescriptionList, type DescriptionListItem } from "../DescriptionList/DescriptionList";
import { TextareaField } from "../Field/TextareaField";
import { Text } from "../Text/Text";
import { FloatingPanel, type FloatingPanelProps } from "./FloatingPanel";
import { DEFAULT_FLOATING_PANEL_LAYOUT, type FloatingPanelLayout } from "./floatingPanelGeometry";

const positions: readonly DescriptionListItem[] = [
  { id: "btc", term: "BTC-USDT perp", description: "Long 0.015 BTC · +12.40 USDT" },
  { id: "eth", term: "ETH-USDT perp", description: "Short 0.40 ETH · −3.10 USDT" },
  { id: "sol", term: "SOL-USDT spot", description: "12.5 SOL · +1.85 USDT" },
];

const meta: Meta<typeof FloatingPanel> = {
  title: "Components/FloatingPanel",
  component: FloatingPanel,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    // Each story in its own frame: the fixed panels would cover the docs page.
    docs: { story: { inline: false, iframeHeight: 640 } },
  },
  argTypes: {
    escapeAction: { control: "select", options: ["minimize", "close", "none"] },
    snapDistance: { control: "number" },
    minWidth: { control: "number" },
    minHeight: { control: "number" },
    maxWidth: { control: "number" },
    maxHeight: { control: "number" },
  },
  args: {
    title: "Trading assistant",
    escapeAction: "minimize",
  },
};

export default meta;
type Story = StoryObj<typeof FloatingPanel>;

type DemoArgs = Omit<FloatingPanelProps, "open" | "onClose" | "children">;

/** The page behind the panel: it stays usable while the panel is open. */
function DemoPage({ onOpen, children }: { onOpen: () => void; children?: ReactNode }) {
  const [clicks, setClicks] = useState(0);
  return (
    <div className="flex min-h-screen flex-col gap-4 bg-gray-50 p-6 dark:bg-black">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" onClick={onOpen}>
          <Bot className="mr-2 h-4 w-4" aria-hidden="true" />
          Open assistant
        </Button>
        <Button type="button" variant="secondary" onClick={() => setClicks((n) => n + 1)}>
          Page button · {clicks} clicks
        </Button>
      </div>
      <Text variant="body-sm" tone="muted">
        Drag the header to move the panel; release it with the pointer at the left, right or bottom
        edge to dock it there. Resize it from its sides and bottom corners. Escape inside it
        minimizes it.
      </Text>
      <div className="max-w-xl">
        <DescriptionList items={positions} layout="inline" />
      </div>
      {children}
    </div>
  );
}

function PanelDemo({ body, ...args }: DemoArgs & { body?: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <DemoPage onOpen={() => setOpen(true)}>
      <FloatingPanel {...args} open={open} onClose={() => setOpen(false)}>
        {body ?? (
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
            <Text variant="body-sm">
              BTC-USDT is up 2.4% today. Your long of 0.015 BTC is 12.40 USDT in profit; the
              liquidation price is 51,240.
            </Text>
            <DescriptionList items={positions} layout="stacked" density="compact" />
          </div>
        )}
      </FloatingPanel>
    </DemoPage>
  );
}

/** Uncontrolled: it opens in the bottom-right corner and keeps its layout between opens. */
export const Default: Story = {
  render: (args) => <PanelDemo {...args} />,
};

/** Docked to the right edge from the start; drag the header to pull it off. */
export const DockedRight: Story = {
  args: { defaultLayout: { dock: "right", size: { width: 400, height: 560 } } },
  render: (args) => <PanelDemo {...args} />,
};

export const DockedBottom: Story = {
  args: { defaultLayout: { dock: "bottom", size: { width: 380, height: 280 } } },
  render: (args) => <PanelDemo {...args} />,
};

/** Starts collapsed to its header in the corner; click the header or the chevron to restore. */
export const Minimized: Story = {
  args: { defaultLayout: { minimized: true } },
  render: (args) => <PanelDemo {...args} />,
};

/** `docks={[]}`: dragged to an edge, the panel stays floating. */
export const FloatingOnly: Story = {
  args: { docks: [] },
  render: (args) => <PanelDemo {...args} />,
};

/**
 * Controlled layout: the app keeps every change (store it to restore the panel after a reload)
 * and can set it, here from the buttons.
 */
export const Controlled: Story = {
  render: function ControlledStory(args) {
    const [open, setOpen] = useState(true);
    const [layout, setLayout] = useState<FloatingPanelLayout>(DEFAULT_FLOATING_PANEL_LAYOUT);
    return (
      <DemoPage onOpen={() => setOpen(true)}>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setLayout({ ...layout, dock: "left", minimized: false })}
          >
            Dock left
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setLayout({ ...layout, dock: "floating" })}
          >
            Float
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setLayout(DEFAULT_FLOATING_PANEL_LAYOUT)}
          >
            Reset
          </Button>
        </div>
        <div className="max-w-md">
          <CodeBlock
            label="onLayoutChange"
            language="json"
            code={JSON.stringify(layout, null, 2)}
          />
        </div>
        <FloatingPanel
          {...args}
          open={open}
          onClose={() => setOpen(false)}
          layout={layout}
          onLayoutChange={setLayout}
        >
          <div className="p-4">
            <Text variant="body-sm" tone="muted">
              Move, dock, resize or minimize the panel; the layout beside updates once per change.
            </Text>
          </div>
        </FloatingPanel>
      </DemoPage>
    );
  },
};

/**
 * `escapeAction="close"` with `initialFocusRef` and `restoreFocus`: the note field takes focus
 * when the panel opens, and Escape closes it and returns focus to "Open assistant".
 */
export const EscapeCloses: Story = {
  args: { escapeAction: "close", restoreFocus: true, title: "Trade note" },
  render: function EscapeClosesStory(args) {
    const [open, setOpen] = useState(false);
    const noteRef = useRef<HTMLTextAreaElement>(null);
    return (
      <DemoPage onOpen={() => setOpen(true)}>
        <FloatingPanel
          {...args}
          open={open}
          onClose={() => setOpen(false)}
          initialFocusRef={noteRef}
          actions={
            <Button
              type="button"
              variant="icon-ghost"
              size="xs"
              aria-label="Note history"
              title="Note history"
            >
              <History className="h-4 w-4" aria-hidden="true" />
            </Button>
          }
        >
          <div className="p-4">
            <TextareaField
              ref={noteRef}
              label="Why this trade?"
              variant="trading"
              autoResize={{ minRows: 3, maxRows: 8 }}
              placeholder="Breakout above the 4h range high…"
            />
          </div>
        </FloatingPanel>
      </DemoPage>
    );
  },
};
