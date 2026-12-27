import { useState, type MouseEvent } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ListTree, RotateCcw, Settings, Table2 } from "lucide-react";
import type { ActionMenuEntry } from "../ActionMenu/ActionMenu";
import { Button } from "../Button/Button";
import { Card } from "../Card/Card";
import { Text } from "../Text/Text";
import { ContextMenu, type ContextMenuPoint } from "./ContextMenu";

const meta: Meta<typeof ContextMenu> = {
  title: "Components/ContextMenu",
  component: ContextMenu,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="flex min-h-96 items-start justify-center">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ContextMenu>;

/**
 * Right-click the area: the menu opens at the pointer with the `ActionMenu` rows (actions with
 * shortcuts, a checkbox, a submenu, a disabled row with its reason). Focus starts on the menu,
 * so ArrowDown goes to the first row and ArrowUp to the last; Esc, Tab or a click outside closes
 * it. Right-clicking elsewhere in the area moves it there.
 */
export const AtPointer: Story = {
  render: function AtPointerStory() {
    const [open, setOpen] = useState(false);
    const [point, setPoint] = useState<ContextMenuPoint | null>(null);
    const [lockedLine, setLockedLine] = useState(false);
    const [lastAction, setLastAction] = useState("none");

    const items: readonly ActionMenuEntry[] = [
      {
        kind: "action",
        id: "reset",
        label: "Reset chart view",
        icon: <RotateCcw size={14} />,
        shortcut: "Alt+R",
        onSelect: () => setLastAction("Reset chart view"),
      },
      { kind: "separator", id: "copy-separator" },
      {
        kind: "action",
        id: "copy",
        label: "Copy price 97,234.5",
        onSelect: () => setLastAction("Copy price"),
      },
      {
        kind: "action",
        id: "paste",
        label: "Paste",
        shortcut: "Ctrl+V",
        description: "Nothing copied yet",
        disabled: true,
        onSelect: () => setLastAction("Paste"),
      },
      { kind: "separator", id: "lock-separator" },
      {
        kind: "checkbox",
        id: "lock-line",
        label: "Lock vertical cursor line by time",
        checked: lockedLine,
        onCheckedChange: setLockedLine,
      },
      { kind: "separator", id: "views-separator" },
      {
        kind: "action",
        id: "table",
        label: "Table view",
        icon: <Table2 size={14} />,
        onSelect: () => setLastAction("Table view"),
      },
      {
        kind: "action",
        id: "object-tree",
        label: "Object tree",
        icon: <ListTree size={14} />,
        onSelect: () => setLastAction("Object tree"),
      },
      { kind: "separator", id: "remove-separator" },
      {
        kind: "submenu",
        id: "remove",
        label: "Remove",
        items: [
          {
            kind: "action",
            id: "remove-indicators",
            label: "Remove 2 indicators",
            tone: "danger",
            onSelect: () => setLastAction("Remove 2 indicators"),
          },
          {
            kind: "action",
            id: "remove-drawings",
            label: "Remove 3 drawings",
            tone: "danger",
            onSelect: () => setLastAction("Remove 3 drawings"),
          },
        ],
      },
      { kind: "separator", id: "settings-separator" },
      {
        kind: "action",
        id: "settings",
        label: "Settings…",
        icon: <Settings size={14} />,
        onSelect: () => setLastAction("Settings"),
      },
    ];

    const onContextMenu = (event: MouseEvent<HTMLDivElement>) => {
      event.preventDefault();
      setPoint({ x: event.clientX, y: event.clientY });
      setOpen(true);
    };

    return (
      <div className="flex w-full max-w-xl flex-col gap-3">
        <div onContextMenu={onContextMenu}>
          <Card>
            <div className="flex min-h-64 items-center justify-center">
              <Text tone="muted">Right-click anywhere in this area</Text>
            </div>
          </Card>
        </div>
        <Text variant="caption" tone="muted">
          Vertical line {lockedLine ? "locked" : "free"}. Last action: {lastAction}
        </Text>
        <ContextMenu
          open={open}
          onOpenChange={setOpen}
          point={point}
          items={items}
          label="Chart actions"
        />
      </div>
    );
  },
};

/**
 * `keepOpen` rows and a compact menu, opened from a button at the button's corner (a keyboard
 * path to the same menu, for example on touch screens). When the menu closes, focus returns to
 * the button.
 */
export const CompactKeepOpen: Story = {
  render: function CompactKeepOpenStory() {
    const [open, setOpen] = useState(false);
    const [point, setPoint] = useState<ContextMenuPoint | null>(null);
    const [visible, setVisible] = useState({ grid: true, crosshair: true, legend: false });

    const row = (id: keyof typeof visible, label: string): ActionMenuEntry => ({
      kind: "checkbox",
      id,
      label,
      keepOpen: true,
      checked: visible[id],
      onCheckedChange: (checked) => setVisible({ ...visible, [id]: checked }),
    });

    return (
      <div className="flex flex-col items-center gap-3">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            setPoint({ x: rect.left, y: rect.bottom });
            setOpen(true);
          }}
        >
          Open at the button
        </Button>
        <Text variant="caption" tone="muted">
          Grid {visible.grid ? "on" : "off"}, crosshair {visible.crosshair ? "on" : "off"}, legend{" "}
          {visible.legend ? "on" : "off"}
        </Text>
        <ContextMenu
          open={open}
          onOpenChange={setOpen}
          point={point}
          items={[
            row("grid", "Grid lines"),
            row("crosshair", "Crosshair"),
            row("legend", "Legend"),
          ]}
          label="Visible layers"
          size="compact"
        />
      </div>
    );
  },
};
