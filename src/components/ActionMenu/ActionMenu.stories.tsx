import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Crosshair,
  Download,
  ExternalLink,
  Keyboard,
  Maximize,
  Menu,
  Minus,
  MoveHorizontal,
  MoveVertical,
  Pencil,
  Search,
  Settings,
  SlidersHorizontal,
  Spline,
  Trash,
  TrendingUp,
} from "lucide-react";
import { LinkProvider } from "../../context/LinkContext";
import { PreventDefaultLink } from "../../stories/PreventDefaultLink";
import { Button } from "../Button/Button";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../Table/Table";
import { Text } from "../Text/Text";
import { ActionMenu, type ActionMenuEntry } from "./ActionMenu";

const noop = () => {};

const rowActions: readonly ActionMenuEntry[] = [
  { kind: "action", id: "edit", label: "Edit", icon: <Pencil size={14} />, onSelect: noop },
  { kind: "action", id: "duplicate", label: "Duplicate", icon: <Copy size={14} />, onSelect: noop },
  {
    kind: "action",
    id: "export",
    label: "Export CSV",
    icon: <Download size={14} />,
    onSelect: noop,
  },
  { kind: "separator", id: "danger-separator" },
  {
    kind: "action",
    id: "delete",
    label: "Delete",
    icon: <Trash size={14} />,
    tone: "danger",
    onSelect: noop,
  },
];

const meta: Meta<typeof ActionMenu> = {
  title: "Components/ActionMenu",
  component: ActionMenu,
  tags: ["autodocs"],
  argTypes: {
    align: { control: "select", options: ["start", "center", "end"] },
    size: { control: "select", options: ["default", "compact"] },
  },
  decorators: [
    (Story) => (
      <LinkProvider component={PreventDefaultLink}>
        <div className="flex min-h-72 items-start justify-center">
          <Story />
        </div>
      </LinkProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ActionMenu>;

export const Default: Story = {
  args: { label: "Order actions", items: rowActions },
};

export const Compact: Story = {
  args: { label: "Order actions", items: rowActions, size: "compact" },
};

/** Labels group items; links navigate through `LinkProvider` or open a new tab. */
export const LabelsAndLinks: Story = {
  args: {
    label: "Report actions",
    items: [
      { kind: "label", id: "view-label", label: "View" },
      { kind: "link", id: "open", label: "Open report", href: "/reports/42" },
      {
        kind: "link",
        id: "docs",
        label: "Report guide",
        icon: <ExternalLink size={14} />,
        href: "https://example.com",
        external: true,
      },
      { kind: "separator", id: "separator" },
      { kind: "label", id: "manage-label", label: "Manage" },
      { kind: "action", id: "rename", label: "Rename", onSelect: noop },
      { kind: "action", id: "archive", label: "Archive", disabled: true, onSelect: noop },
      { kind: "action", id: "delete", label: "Delete", tone: "danger", onSelect: noop },
    ],
  },
};

export const CustomTrigger: Story = {
  args: {
    label: "Bulk actions",
    items: rowActions,
    align: "start",
    renderTrigger: ({ open }) => (
      <Button variant="secondary" size="sm">
        Actions
        {open ? (
          <ChevronUp aria-hidden="true" size={14} className="ml-1" />
        ) : (
          <ChevronDown aria-hidden="true" size={14} className="ml-1" />
        )}
      </Button>
    ),
  },
};

/**
 * Keyboard: Tab to the trigger, then Enter, Space or ArrowDown opens on the first item and
 * ArrowUp on the last. ArrowUp/ArrowDown move (wrapping past the ends), Home/End jump, a
 * letter moves to the next item starting with it, Enter or Space runs it, and Esc or Tab
 * closes and returns focus to the trigger. The disabled item is skipped.
 */
export const KeyboardDemo: Story = {
  render: function KeyboardDemoStory() {
    const [lastAction, setLastAction] = useState("none");
    const items: readonly ActionMenuEntry[] = [
      { kind: "action", id: "approve", label: "Approve", onSelect: () => setLastAction("Approve") },
      { kind: "action", id: "assign", label: "Assign", onSelect: () => setLastAction("Assign") },
      { kind: "action", id: "archive", label: "Archive", disabled: true, onSelect: noop },
      { kind: "action", id: "comment", label: "Comment", onSelect: () => setLastAction("Comment") },
      { kind: "separator", id: "separator" },
      {
        kind: "action",
        id: "reject",
        label: "Reject",
        tone: "danger",
        onSelect: () => setLastAction("Reject"),
      },
    ];

    return (
      <div className="flex flex-col items-center gap-3">
        <ActionMenu label="Request actions" items={items} />
        <Text variant="caption" tone="muted">
          Last action: {lastAction}
        </Text>
      </div>
    );
  },
};

/**
 * The trigger and the menu stop click propagation, so opening the menu or choosing an item
 * does not trigger the clickable row.
 */
export const InClickableRow: Story = {
  render: function InClickableRowStory() {
    const [message, setMessage] = useState("Click a row or its menu");
    const regions = ["Region A", "Region B", "Region C"];

    return (
      <div className="w-full max-w-xl">
        <Table>
          <TableHead>
            <tr>
              <TableHeaderCell>Region</TableHeaderCell>
              <TableHeaderCell align="right">
                <span className="sr-only">Actions</span>
              </TableHeaderCell>
            </tr>
          </TableHead>
          <TableBody>
            {regions.map((region) => (
              <TableRow
                key={region}
                interactive
                className="cursor-pointer"
                onClick={() => setMessage(`Row opened: ${region}`)}
              >
                <TableCell>{region}</TableCell>
                <TableCell align="right">
                  <ActionMenu
                    label={`Actions for ${region}`}
                    items={[
                      {
                        kind: "action",
                        id: "edit",
                        label: "Edit",
                        onSelect: () => setMessage(`Edit: ${region}`),
                      },
                      {
                        kind: "action",
                        id: "delete",
                        label: "Delete",
                        tone: "danger",
                        onSelect: () => setMessage(`Delete: ${region}`),
                      },
                    ]}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Text variant="caption" tone="muted" className="mt-3">
          {message}
        </Text>
      </div>
    );
  },
};

type PriceScaleMode = "regular" | "percent" | "indexed" | "log";

/**
 * Checkbox rows with a check, a radio group, shortcut keys, a value in the description line and
 * submenus (hover, click, Enter, Space or ArrowRight opens one; ArrowLeft or Esc closes it). The
 * check column keeps every label lined up. Choosing a row closes the menu.
 */
export const CheckboxRadioAndSubmenus: Story = {
  render: function CheckboxRadioAndSubmenusStory() {
    const [auto, setAuto] = useState(true);
    const [ratioLocked, setRatioLocked] = useState(false);
    const [mainOnly, setMainOnly] = useState(false);
    const [inverted, setInverted] = useState(false);
    const [mode, setMode] = useState<PriceScaleMode>("regular");
    const [left, setLeft] = useState(false);
    const [plusButton, setPlusButton] = useState(true);
    const [labels, setLabels] = useState({ symbolName: false, lastPrice: true, countdown: true });
    const [priceLine, setPriceLine] = useState(true);
    const [lastAction, setLastAction] = useState("none");

    const modeItem = (id: PriceScaleMode, label: string, shortcut?: string): ActionMenuEntry => ({
      kind: "radio",
      id,
      label,
      shortcut,
      checked: mode === id,
      onSelect: () => setMode(id),
    });

    const items: readonly ActionMenuEntry[] = [
      {
        kind: "checkbox",
        id: "auto",
        label: "Auto (fits data to screen)",
        checked: auto,
        onCheckedChange: setAuto,
      },
      {
        kind: "checkbox",
        id: "ratio",
        label: "Lock price to bar ratio",
        description: "0.9470",
        checked: ratioLocked,
        onCheckedChange: setRatioLocked,
      },
      {
        kind: "checkbox",
        id: "main-only",
        label: "Scale price chart only",
        checked: mainOnly,
        onCheckedChange: setMainOnly,
      },
      {
        kind: "checkbox",
        id: "invert",
        label: "Invert scale",
        shortcut: "Alt+I",
        checked: inverted,
        onCheckedChange: setInverted,
      },
      { kind: "separator", id: "modes-separator" },
      modeItem("regular", "Regular"),
      modeItem("percent", "Percent", "Alt+P"),
      modeItem("indexed", "Indexed to 100"),
      modeItem("log", "Logarithmic", "Alt+L"),
      { kind: "separator", id: "position-separator" },
      {
        kind: "checkbox",
        id: "left",
        label: "Move scale to left",
        checked: left,
        onCheckedChange: setLeft,
      },
      { kind: "separator", id: "labels-separator" },
      {
        kind: "submenu",
        id: "labels",
        label: "Labels",
        items: [
          {
            kind: "checkbox",
            id: "symbol-name",
            label: "Symbol name label",
            checked: labels.symbolName,
            onCheckedChange: (checked) => setLabels({ ...labels, symbolName: checked }),
          },
          {
            kind: "checkbox",
            id: "last-price",
            label: "Symbol last price label",
            checked: labels.lastPrice,
            onCheckedChange: (checked) => setLabels({ ...labels, lastPrice: checked }),
          },
          {
            kind: "checkbox",
            id: "previous-close",
            label: "Symbol previous day close price label",
            description: "Not available on daily intervals",
            disabled: true,
            checked: false,
            onCheckedChange: noop,
          },
          {
            kind: "checkbox",
            id: "countdown",
            label: "Countdown to bar close",
            checked: labels.countdown,
            onCheckedChange: (checked) => setLabels({ ...labels, countdown: checked }),
          },
        ],
      },
      {
        kind: "submenu",
        id: "lines",
        label: "Lines",
        items: [
          {
            kind: "checkbox",
            id: "price-line",
            label: "Price line",
            checked: priceLine,
            onCheckedChange: setPriceLine,
          },
          {
            kind: "submenu",
            id: "line-style",
            label: "Line style",
            items: [
              {
                kind: "action",
                id: "solid",
                label: "Solid",
                onSelect: () => setLastAction("Solid"),
              },
              {
                kind: "action",
                id: "dashed",
                label: "Dashed",
                onSelect: () => setLastAction("Dashed"),
              },
            ],
          },
        ],
      },
      {
        kind: "checkbox",
        id: "plus",
        label: "Plus button",
        checked: plusButton,
        onCheckedChange: setPlusButton,
      },
      { kind: "separator", id: "settings-separator" },
      {
        kind: "action",
        id: "settings",
        label: "More settings…",
        icon: <Settings size={14} />,
        onSelect: () => setLastAction("More settings"),
      },
    ];

    return (
      <div className="flex flex-col items-center gap-3">
        <ActionMenu
          label="Price scale settings"
          items={items}
          align="end"
          renderTrigger={() => (
            <Button type="button" variant="icon-ghost" size="sm" aria-label="Price scale settings">
              <Settings aria-hidden="true" size={16} />
            </Button>
          )}
        />
        <Text variant="caption" tone="muted">
          Mode: {mode}. Last action: {lastAction}
        </Text>
      </div>
    );
  },
};

type UnitChoice = "value" | "ticks" | "percentage";

/**
 * `keepOpen` rows leave the menu open, so several display rows can change in a row. Labels head
 * the sections; the radio rows after a label form its group. A disabled row tells why in its
 * description.
 */
export const KeepOpen: Story = {
  render: function KeepOpenStory() {
    const [openOrders, setOpenOrders] = useState(true);
    const [positions, setPositions] = useState(true);
    const [liquidation, setLiquidation] = useState(false);
    const [unit, setUnit] = useState<UnitChoice>("value");
    const [countdown, setCountdown] = useState(true);

    const unitItem = (id: UnitChoice, label: string): ActionMenuEntry => ({
      kind: "radio",
      id: `unit-${id}`,
      label,
      keepOpen: true,
      checked: unit === id,
      onSelect: () => setUnit(id),
    });

    const items: readonly ActionMenuEntry[] = [
      { kind: "label", id: "trading", label: "Trading" },
      {
        kind: "checkbox",
        id: "open-orders",
        label: "Open orders",
        keepOpen: true,
        checked: openOrders,
        onCheckedChange: setOpenOrders,
      },
      {
        kind: "checkbox",
        id: "positions",
        label: "Cost of positions",
        keepOpen: true,
        checked: positions,
        onCheckedChange: setPositions,
      },
      {
        kind: "checkbox",
        id: "liquidation",
        label: "Liquidation price",
        keepOpen: true,
        checked: liquidation,
        onCheckedChange: setLiquidation,
      },
      {
        kind: "checkbox",
        id: "breakeven",
        label: "Breakeven price",
        description: "Not provided for this account",
        keepOpen: true,
        disabled: true,
        checked: false,
        onCheckedChange: noop,
      },
      { kind: "separator", id: "unit-separator" },
      { kind: "label", id: "unit-label", label: "TP/SL display" },
      unitItem("value", "Value"),
      unitItem("ticks", "Ticks"),
      unitItem("percentage", "Percentage"),
      { kind: "separator", id: "chart-separator" },
      { kind: "label", id: "chart", label: "Chart" },
      {
        kind: "checkbox",
        id: "countdown",
        label: "Countdown",
        keepOpen: true,
        checked: countdown,
        onCheckedChange: setCountdown,
      },
    ];

    return (
      <div className="flex flex-col items-center gap-3">
        <ActionMenu
          label="Display"
          items={items}
          align="start"
          renderTrigger={({ open }) => (
            <Button type="button" variant="ghost" size="sm" pressed={open}>
              <SlidersHorizontal aria-hidden="true" size={14} className="mr-1" />
              Display
            </Button>
          )}
        />
        <Text variant="caption" tone="muted">
          Orders {openOrders ? "on" : "off"}, positions {positions ? "on" : "off"}, liquidation{" "}
          {liquidation ? "on" : "off"}, TP/SL in {unit}, countdown {countdown ? "on" : "off"}
        </Text>
      </div>
    );
  },
};

/**
 * Toggle rows draw a switch at their end (`menuitemcheckbox`); shortcuts show as keys and are
 * announced through `aria-keyshortcuts`. Register the keys themselves with `useHotkey`.
 */
export const TogglesAndShortcuts: Story = {
  render: function TogglesAndShortcutsStory() {
    const [panelVisible, setPanelVisible] = useState(true);
    const [lastAction, setLastAction] = useState("none");

    const items: readonly ActionMenuEntry[] = [
      {
        kind: "action",
        id: "quick-search",
        label: "Quick search",
        icon: <Search size={14} />,
        shortcut: "Ctrl+K",
        onSelect: () => setLastAction("Quick search"),
      },
      {
        kind: "action",
        id: "settings",
        label: "Settings…",
        icon: <Settings size={14} />,
        onSelect: () => setLastAction("Settings"),
      },
      {
        kind: "action",
        id: "fullscreen",
        label: "Fullscreen mode",
        icon: <Maximize size={14} />,
        shortcut: "Shift+F",
        onSelect: () => setLastAction("Fullscreen mode"),
      },
      {
        kind: "toggle",
        id: "drawings-panel",
        label: "Drawings panel",
        icon: <Pencil size={14} />,
        checked: panelVisible,
        onCheckedChange: setPanelVisible,
      },
      {
        kind: "action",
        id: "shortcuts",
        label: "Keyboard shortcuts",
        icon: <Keyboard size={14} />,
        shortcut: "Ctrl+/",
        onSelect: () => setLastAction("Keyboard shortcuts"),
      },
      { kind: "separator", id: "reset-separator" },
      {
        kind: "action",
        id: "reset",
        label: "Reset time scale",
        shortcut: "Ctrl+Alt+Q",
        onSelect: () => setLastAction("Reset time scale"),
      },
    ];

    return (
      <div className="flex flex-col items-center gap-3">
        <ActionMenu
          label="Main menu"
          items={items}
          align="start"
          renderTrigger={() => (
            <Button type="button" variant="icon-ghost" size="sm" aria-label="Main menu">
              <Menu aria-hidden="true" size={16} />
            </Button>
          )}
        />
        <Text variant="caption" tone="muted">
          Drawings panel {panelVisible ? "shown" : "hidden"}. Last action: {lastAction}
        </Text>
      </div>
    );
  },
};

type LineTool = "trend" | "ray" | "horizontal" | "horizontal-ray" | "vertical" | "cross";

const LINE_TOOLS: readonly {
  id: LineTool;
  label: string;
  shortcut?: string;
  icon: ReactNode;
}[] = [
  { id: "trend", label: "Trend line", shortcut: "Alt+T", icon: <TrendingUp size={14} /> },
  { id: "ray", label: "Ray", icon: <Spline size={14} /> },
  { id: "horizontal", label: "Horizontal line", shortcut: "Alt+H", icon: <Minus size={14} /> },
  {
    id: "horizontal-ray",
    label: "Horizontal ray",
    shortcut: "Alt+J",
    icon: <MoveHorizontal size={14} />,
  },
  { id: "vertical", label: "Vertical line", shortcut: "Alt+V", icon: <MoveVertical size={14} /> },
  { id: "cross", label: "Cross line", shortcut: "Alt+C", icon: <Crosshair size={14} /> },
];

/**
 * A fly-out next to a vertical toolbar (`side="right"`): section headings, tool rows with icons
 * and shortcuts, and a favourite star at each row's end (on hover and focus, always while
 * starred). The star toggles without choosing the tool or closing the menu; ArrowRight moves from
 * a row to its star and ArrowLeft back.
 */
export const FlyOutWithFavorites: Story = {
  render: function FlyOutWithFavoritesStory() {
    const [armed, setArmed] = useState<LineTool>("trend");
    const [favorites, setFavorites] = useState<readonly LineTool[]>(["horizontal"]);

    const toolItem = (tool: (typeof LINE_TOOLS)[number]): ActionMenuEntry => ({
      kind: "action",
      id: tool.id,
      label: tool.label,
      icon: tool.icon,
      shortcut: tool.shortcut,
      onSelect: () => setArmed(tool.id),
      favorite: {
        active: favorites.includes(tool.id),
        label: `Favorite ${tool.label}`,
        onToggle: (active) =>
          setFavorites(
            active ? [...favorites, tool.id] : favorites.filter((value) => value !== tool.id),
          ),
      },
    });

    const items: readonly ActionMenuEntry[] = [
      { kind: "label", id: "lines-label", label: "Lines" },
      ...LINE_TOOLS.slice(0, 2).map(toolItem),
      { kind: "label", id: "levels-label", label: "Levels" },
      ...LINE_TOOLS.slice(2).map(toolItem),
    ];
    const armedTool = LINE_TOOLS.find((tool) => tool.id === armed);

    return (
      <div className="flex items-start gap-6">
        <ActionMenu
          label="Trend line tools"
          items={items}
          side="right"
          align="start"
          renderTrigger={({ open }) => (
            <Button
              type="button"
              variant="icon-ghost"
              size="sm"
              pressed={open}
              aria-label="Trend line tools"
            >
              {armedTool?.icon}
            </Button>
          )}
        />
        <Text variant="caption" tone="muted">
          Armed: {armedTool?.label}. Favorites: {favorites.join(", ") || "none"}
        </Text>
      </div>
    );
  },
};
