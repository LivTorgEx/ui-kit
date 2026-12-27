import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Camera,
  ChartArea,
  ChartCandlestick,
  ChartLine,
  Eye,
  Layers,
  Lock,
  LockOpen,
  Magnet,
  Minus,
  MousePointer2,
  Pause,
  Play,
  SeparatorVertical,
  Settings,
  Square,
  StepBack,
  StepForward,
  Trash2,
  TrendingUp,
  Type,
  X,
} from "lucide-react";
import { Button } from "../Button/Button";
import { GroupButton } from "../Field/GroupButton";
import { TextField } from "../Field/TextField";
import { Text } from "../Text/Text";
import { HeikinAshiIcon } from "../../icons/ChartType/HeikinAshiIcon";
import { HollowCandlesIcon } from "../../icons/ChartType/HollowCandlesIcon";
import { OhlcBarsIcon } from "../../icons/ChartType/OhlcBarsIcon";
import { Toolbar } from "./Toolbar";
import type { ToolbarOffset } from "./toolbarDrag";
import { ToolbarDragHandle } from "./ToolbarDragHandle";
import { ToolbarGroup } from "./ToolbarGroup";
import { ToolbarSeparator } from "./ToolbarSeparator";

const chartTypes: readonly { value: string; label: string; icon: ReactNode }[] = [
  { value: "candles", label: "Candles", icon: <ChartCandlestick className="h-4 w-4" /> },
  { value: "hollow", label: "Hollow candles", icon: <HollowCandlesIcon /> },
  { value: "bars", label: "Bars", icon: <OhlcBarsIcon /> },
  { value: "line", label: "Line", icon: <ChartLine className="h-4 w-4" /> },
  { value: "area", label: "Area", icon: <ChartArea className="h-4 w-4" /> },
  { value: "heikin-ashi", label: "Heikin Ashi", icon: <HeikinAshiIcon /> },
];

const drawingTools: readonly { value: string; label: string; icon: ReactNode }[] = [
  { value: "cursor", label: "Cursor", icon: <MousePointer2 className="h-4 w-4" /> },
  { value: "trend", label: "Trend line", icon: <TrendingUp className="h-4 w-4" /> },
  { value: "horizontal", label: "Horizontal line", icon: <Minus className="h-4 w-4" /> },
  { value: "vertical", label: "Vertical line", icon: <SeparatorVertical className="h-4 w-4" /> },
  { value: "rectangle", label: "Rectangle", icon: <Square className="h-4 w-4" /> },
  { value: "text", label: "Text note", icon: <Type className="h-4 w-4" /> },
];

const meta: Meta<typeof Toolbar> = {
  title: "Components/Toolbar",
  component: Toolbar,
  tags: ["autodocs"],
  argTypes: {
    orientation: { control: "select", options: ["horizontal", "vertical"] },
    appearance: { control: "select", options: ["inline", "floating"] },
    edge: { control: "select", options: ["start", "end"] },
    density: { control: "select", options: ["default", "compact"] },
    wrap: { control: "boolean" },
    scroll: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof Toolbar>;

/**
 * A chart header: one Tab stop, Left/Right move between the buttons (Home/End jump), and Tab
 * back in returns to the last focused button.
 */
export const Default: Story = {
  args: { ariaLabel: "Chart controls" },
  render: function ChartHeaderStory(args) {
    const [chartType, setChartType] = useState("candles");
    const [magnet, setMagnet] = useState(false);

    return (
      <Toolbar {...args}>
        <ToolbarGroup ariaLabel="Chart type">
          {chartTypes.map(({ value, label, icon }) => (
            <Button
              key={value}
              type="button"
              variant="icon-ghost"
              size="sm"
              aria-label={label}
              title={label}
              pressed={chartType === value}
              onClick={() => setChartType(value)}
            >
              {icon}
            </Button>
          ))}
        </ToolbarGroup>
        <ToolbarSeparator />
        <Button type="button" variant="ghost" size="sm">
          Indicators
        </Button>
        <Button
          type="button"
          variant="icon-ghost"
          size="sm"
          aria-label="Magnet"
          pressed={magnet}
          onClick={() => setMagnet((value) => !value)}
        >
          <Magnet className="h-4 w-4" />
        </Button>
        <ToolbarSeparator />
        <Button type="button" variant="icon-ghost" size="sm" aria-label="Screenshot">
          <Camera className="h-4 w-4" />
        </Button>
      </Toolbar>
    );
  },
};

/** A side tool column: Up/Down move between the tools; the armed tool is `pressed`. */
export const Vertical: Story = {
  args: { ariaLabel: "Drawing tools", orientation: "vertical", density: "compact" },
  render: function DrawingToolsStory(args) {
    const [armed, setArmed] = useState("cursor");
    const [visible, setVisible] = useState(true);

    return (
      <div className="flex h-96">
        <Toolbar {...args}>
          <ToolbarGroup ariaLabel="Tools">
            {drawingTools.map(({ value, label, icon }) => (
              <Button
                key={value}
                type="button"
                variant="icon-ghost"
                size="sm"
                aria-label={label}
                title={label}
                pressed={armed === value}
                onClick={() => setArmed(value)}
              >
                {icon}
              </Button>
            ))}
          </ToolbarGroup>
          <ToolbarSeparator />
          <Button
            type="button"
            variant="icon-ghost"
            size="sm"
            aria-label="Hide drawings"
            pressed={!visible}
            onClick={() => setVisible((value) => !value)}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button type="button" variant="icon-ghost" size="sm" aria-label="Remove all drawings">
            <Trash2 className="h-4 w-4" />
          </Button>
        </Toolbar>
      </div>
    );
  },
};

/**
 * `scroll`: a tool column in a pane too short for it. The arrow at an end shows while tools are
 * hidden on its side and scrolls them; the wheel, touch and Up/Down focus scroll them too.
 */
export const Scrolling: Story = {
  args: { ariaLabel: "Drawing tools", orientation: "vertical", density: "compact", scroll: true },
  render: function ScrollingToolsStory(args) {
    const [armed, setArmed] = useState("cursor");

    return (
      <div className="flex h-48">
        <Toolbar {...args}>
          {drawingTools.map(({ value, label, icon }) => (
            <Button
              key={value}
              type="button"
              variant="icon-ghost"
              size="sm"
              aria-label={label}
              title={label}
              pressed={armed === value}
              onClick={() => setArmed(value)}
            >
              {icon}
            </Button>
          ))}
          <ToolbarSeparator />
          <Button type="button" variant="icon-ghost" size="sm" aria-label="Lock drawings">
            <Lock className="h-4 w-4" />
          </Button>
          <Button type="button" variant="icon-ghost" size="sm" aria-label="Hide drawings">
            <Eye className="h-4 w-4" />
          </Button>
          <ToolbarSeparator />
          <Button type="button" variant="icon-ghost" size="sm" aria-label="Remove all drawings">
            <Trash2 className="h-4 w-4" />
          </Button>
        </Toolbar>
      </div>
    );
  },
};

const dateRanges = ["1D", "5D", "1M", "3M", "6M", "YTD", "1Y", "5Y", "All"] as const;

/**
 * The hairline side of inline toolbars in a chart card: `edge="end"` (default) under the top
 * toolbar and right of the left tool column; `edge="start"` left of the right icon strip and above
 * the bottom toolbar (the story's controls drive the bottom one).
 */
export const Edges: Story = {
  args: { ariaLabel: "Date ranges", edge: "start", density: "compact" },
  render: function ChartCardStory(args) {
    const [armed, setArmed] = useState("cursor");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [range, setRange] = useState<(typeof dateRanges)[number]>("1D");

    return (
      <div className="flex h-96 flex-col border border-gray-200 dark:border-gray-800">
        <Toolbar ariaLabel="Chart toolbar">
          <Button type="button" variant="ghost" size="sm">
            Indicators
          </Button>
          <ToolbarSeparator />
          <Button type="button" variant="icon-ghost" size="sm" aria-label="Take a snapshot">
            <Camera className="h-4 w-4" />
          </Button>
        </Toolbar>
        <div className="flex min-h-0 flex-1">
          <Toolbar ariaLabel="Drawing tools" orientation="vertical" density="compact">
            {drawingTools.slice(0, 3).map(({ value, label, icon }) => (
              <Button
                key={value}
                type="button"
                variant="icon-ghost"
                size="sm"
                aria-label={label}
                title={label}
                pressed={armed === value}
                onClick={() => setArmed(value)}
              >
                {icon}
              </Button>
            ))}
          </Toolbar>
          <div className="min-w-0 flex-1" />
          <Toolbar ariaLabel="Chart sidebar" orientation="vertical" density="compact" edge="start">
            <Button
              type="button"
              variant="icon-ghost"
              size="sm"
              aria-label="Object tree and data window"
              title="Object tree and data window"
              pressed={sidebarOpen}
              onClick={() => setSidebarOpen((value) => !value)}
            >
              <Layers className="h-4 w-4" />
            </Button>
          </Toolbar>
        </div>
        <Toolbar {...args}>
          {dateRanges.map((value) => (
            <Button
              key={value}
              type="button"
              variant="ghost"
              size="xs"
              pressed={range === value}
              onClick={() => setRange(value)}
            >
              {value}
            </Button>
          ))}
        </Toolbar>
      </div>
    );
  },
};

/** A raised bar over a chart canvas, placed with layout classes. */
export const Floating: Story = {
  args: { ariaLabel: "Bar replay", appearance: "floating", density: "compact" },
  render: function ReplayBarStory(args) {
    const [playing, setPlaying] = useState(false);

    return (
      <div className="relative h-48 border border-gray-200 dark:border-gray-800">
        <Toolbar {...args} className="absolute left-1/2 top-2 -translate-x-1/2">
          <Button type="button" variant="icon-ghost" size="sm" aria-label="Step back">
            <StepBack className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="icon-ghost"
            size="sm"
            aria-label={playing ? "Pause" : "Play"}
            onClick={() => setPlaying((value) => !value)}
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button type="button" variant="icon-ghost" size="sm" aria-label="Step forward">
            <StepForward className="h-4 w-4" />
          </Button>
          <ToolbarSeparator />
          <Text as="span" variant="caption" tone="muted">
            2026-12-22 14:05
          </Text>
          <ToolbarSeparator />
          <Button type="button" variant="icon-ghost" size="sm" aria-label="Exit replay">
            <X className="h-4 w-4" />
          </Button>
        </Toolbar>
      </div>
    );
  },
};

/**
 * Mixed controls in a narrow, wrapping floating bar. The seed field keeps Left/Right for its
 * caret and the volatility choice keeps its own arrow keys; Tab leaves the toolbar from either.
 */
export const WrappingFields: Story = {
  args: { ariaLabel: "Forecast", appearance: "floating", wrap: true },
  render: function ForecastBarStory(args) {
    const [armed, setArmed] = useState(false);
    const [seed, setSeed] = useState("1");
    const [volatility, setVolatility] = useState("1");

    return (
      <div className="w-80">
        <Toolbar {...args}>
          <Button
            type="button"
            variant="secondary"
            pressed={armed}
            onClick={() => setArmed((value) => !value)}
          >
            Forecast
          </Button>
          <TextField
            aria-label="Seed"
            inputMode="numeric"
            value={seed}
            onChange={(event) => setSeed(event.target.value)}
          />
          <GroupButton
            ariaLabel="Volatility"
            value={volatility}
            onChange={setVolatility}
            options={[
              { value: "0", label: "0×" },
              { value: "1", label: "1×" },
              { value: "2", label: "2×" },
            ]}
          />
          <Button type="button" variant="ghost">
            Clear
          </Button>
        </Toolbar>
      </div>
    );
  },
};

/**
 * A floating bar the user moves by its grip (`ToolbarDragHandle`) inside the positioned element it
 * sits in; it cannot leave that element. The offset is controlled: `onOffsetChange` reports it
 * once per drag and the story keeps it in state (a chart keeps it in its settings); `null` is the
 * place the layout classes give.
 */
export const Draggable: Story = {
  args: { ariaLabel: "Selected drawing", appearance: "floating", density: "compact" },
  render: function SelectedDrawingStory({ ariaLabel, density }) {
    const [offset, setOffset] = useState<ToolbarOffset | null>(null);
    const [locked, setLocked] = useState(false);
    const lockLabel = locked ? "Unlock" : "Lock";

    return (
      <div className="flex flex-col gap-2">
        <div className="relative h-72 border border-gray-200 dark:border-gray-800">
          <Toolbar
            ariaLabel={ariaLabel}
            appearance="floating"
            density={density}
            offset={offset}
            onOffsetChange={setOffset}
            className="absolute left-1/2 top-2 -translate-x-1/2"
          >
            <ToolbarDragHandle />
            <Button type="button" variant="icon-ghost" size="sm" aria-label="Settings">
              <Settings className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="icon-ghost"
              size="sm"
              aria-label={lockLabel}
              title={lockLabel}
              pressed={locked}
              onClick={() => setLocked((value) => !value)}
            >
              {locked ? <Lock className="h-4 w-4" /> : <LockOpen className="h-4 w-4" />}
            </Button>
            <Button type="button" variant="icon-ghost" size="sm" aria-label="Remove">
              <Trash2 className="h-4 w-4" />
            </Button>
          </Toolbar>
        </div>
        <div className="flex items-center gap-2">
          <Text as="span" variant="caption" tone="muted">
            {offset === null ? "offset: null" : `offset: ${offset.x}, ${offset.y}`}
          </Text>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={offset === null}
            onClick={() => setOffset(null)}
          >
            Reset
          </Button>
        </div>
      </div>
    );
  },
};

/** The grip of a vertical floating bar sits at its top and is dragged the same way. */
export const DraggableVertical: Story = {
  args: {
    ariaLabel: "Favorite drawing tools",
    appearance: "floating",
    orientation: "vertical",
    density: "compact",
  },
  render: function FavoriteToolsStory({ ariaLabel, orientation, density }) {
    const [offset, setOffset] = useState<ToolbarOffset | null>({ x: 24, y: 16 });
    const [armed, setArmed] = useState<string | null>(null);

    return (
      <div className="relative h-72 border border-gray-200 dark:border-gray-800">
        <Toolbar
          ariaLabel={ariaLabel}
          appearance="floating"
          orientation={orientation}
          density={density}
          offset={offset}
          onOffsetChange={setOffset}
          className="absolute left-0 top-0"
        >
          <ToolbarDragHandle />
          {drawingTools.slice(1, 5).map(({ value, label, icon }) => (
            <Button
              key={value}
              type="button"
              variant="icon-ghost"
              size="sm"
              aria-label={label}
              title={label}
              pressed={armed === value}
              onClick={() => setArmed((current) => (current === value ? null : value))}
            >
              {icon}
            </Button>
          ))}
        </Toolbar>
      </div>
    );
  },
};
