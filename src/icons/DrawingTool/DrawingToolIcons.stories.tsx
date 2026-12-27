import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArrowBigDown,
  ArrowBigUp,
  Brush,
  Circle,
  Dot,
  Ellipse,
  Eraser,
  Eye,
  Flag,
  Globe,
  Highlighter,
  ImageIcon,
  Link2,
  Link2Off,
  Lock,
  LockOpen,
  MapPin,
  MessageCircle,
  MessageSquare,
  MousePointer2,
  MoveUpRight,
  RectangleHorizontal,
  Ruler,
  Signpost,
  Smile,
  Spline,
  StickyNote,
  Table,
  Tag,
  Trash2,
  Triangle,
  Type,
  WandSparkles,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Divider } from "../../components/Divider/Divider";
import { Icon, type IconComponent, type IconSize } from "../../components/Icon/Icon";
import { Kbd } from "../../components/Kbd/Kbd";
import { Text } from "../../components/Text/Text";
import { AbcdPatternIcon } from "./AbcdPatternIcon";
import { AnchoredVolumeProfileIcon } from "./AnchoredVolumeProfileIcon";
import { AnchoredVwapIcon } from "./AnchoredVwapIcon";
import { ArcIcon } from "./ArcIcon";
import { ArrowMarkerIcon } from "./ArrowMarkerIcon";
import { BarsPatternIcon } from "./BarsPatternIcon";
import { CrossCursorIcon } from "./CrossCursorIcon";
import { CrossLineIcon } from "./CrossLineIcon";
import { CyclicLinesIcon } from "./CyclicLinesIcon";
import { CypherPatternIcon } from "./CypherPatternIcon";
import { DateAndPriceRangeIcon } from "./DateAndPriceRangeIcon";
import { DateRangeIcon } from "./DateRangeIcon";
import { DemonstrationCursorIcon } from "./DemonstrationCursorIcon";
import { DisjointChannelIcon } from "./DisjointChannelIcon";
import { DoubleCurveIcon } from "./DoubleCurveIcon";
import { ElliottCorrectionWaveIcon } from "./ElliottCorrectionWaveIcon";
import { ElliottDoubleComboWaveIcon } from "./ElliottDoubleComboWaveIcon";
import { ElliottImpulseWaveIcon } from "./ElliottImpulseWaveIcon";
import { ElliottTriangleWaveIcon } from "./ElliottTriangleWaveIcon";
import { ElliottTripleComboWaveIcon } from "./ElliottTripleComboWaveIcon";
import { ExtendedLineIcon } from "./ExtendedLineIcon";
import { FibChannelIcon } from "./FibChannelIcon";
import { FibCirclesIcon } from "./FibCirclesIcon";
import { FibRetracementIcon } from "./FibRetracementIcon";
import { FibSpeedResistanceArcsIcon } from "./FibSpeedResistanceArcsIcon";
import { FibSpeedResistanceFanIcon } from "./FibSpeedResistanceFanIcon";
import { FibSpiralIcon } from "./FibSpiralIcon";
import { FibTimeZoneIcon } from "./FibTimeZoneIcon";
import { FibWedgeIcon } from "./FibWedgeIcon";
import { FixedRangeVolumeProfileIcon } from "./FixedRangeVolumeProfileIcon";
import { FlatTopBottomIcon } from "./FlatTopBottomIcon";
import { ForecastIcon } from "./ForecastIcon";
import { GannBoxIcon } from "./GannBoxIcon";
import { GannFanIcon } from "./GannFanIcon";
import { GannSquareFixedIcon } from "./GannSquareFixedIcon";
import { GannSquareIcon } from "./GannSquareIcon";
import { GhostFeedIcon } from "./GhostFeedIcon";
import { HeadAndShouldersIcon } from "./HeadAndShouldersIcon";
import { HideDrawingsIcon } from "./HideDrawingsIcon";
import { HideIndicatorsIcon } from "./HideIndicatorsIcon";
import { HidePositionsAndOrdersIcon } from "./HidePositionsAndOrdersIcon";
import { HorizontalCursorIcon } from "./HorizontalCursorIcon";
import { HorizontalLineIcon } from "./HorizontalLineIcon";
import { HorizontalRayIcon } from "./HorizontalRayIcon";
import { InfoLineIcon } from "./InfoLineIcon";
import { InsidePitchforkIcon } from "./InsidePitchforkIcon";
import { KeepDrawingIcon } from "./KeepDrawingIcon";
import { LongPositionIcon } from "./LongPositionIcon";
import { ModifiedSchiffPitchforkIcon } from "./ModifiedSchiffPitchforkIcon";
import { ParallelChannelIcon } from "./ParallelChannelIcon";
import { PathIcon } from "./PathIcon";
import { PitchfanIcon } from "./PitchfanIcon";
import { PitchforkIcon } from "./PitchforkIcon";
import { PolylineIcon } from "./PolylineIcon";
import { PositionForecastIcon } from "./PositionForecastIcon";
import { PriceNoteIcon } from "./PriceNoteIcon";
import { PriceRangeIcon } from "./PriceRangeIcon";
import { RayIcon } from "./RayIcon";
import { RegressionTrendIcon } from "./RegressionTrendIcon";
import { RotatedRectangleIcon } from "./RotatedRectangleIcon";
import { SchiffPitchforkIcon } from "./SchiffPitchforkIcon";
import { SectorIcon } from "./SectorIcon";
import { ShortPositionIcon } from "./ShortPositionIcon";
import { SineLineIcon } from "./SineLineIcon";
import { StrongMagnetIcon } from "./StrongMagnetIcon";
import { ThreeDrivesPatternIcon } from "./ThreeDrivesPatternIcon";
import { TimeCyclesIcon } from "./TimeCyclesIcon";
import { TrendAngleIcon } from "./TrendAngleIcon";
import { TrendBasedFibExtensionIcon } from "./TrendBasedFibExtensionIcon";
import { TrendBasedFibTimeIcon } from "./TrendBasedFibTimeIcon";
import { TrendLineIcon } from "./TrendLineIcon";
import { TrianglePatternIcon } from "./TrianglePatternIcon";
import { VerticalCursorIcon } from "./VerticalCursorIcon";
import { VerticalLineIcon } from "./VerticalLineIcon";
import { WeakMagnetIcon } from "./WeakMagnetIcon";
import { XabcdPatternIcon } from "./XabcdPatternIcon";

type DrawingToolIconEntry = {
  /** The row's label (or the button's tooltip) in the left drawing toolbar. */
  label: string;
  /** The kit export name, or the lucide icon used for the row. */
  name: string;
  source: "kit" | "lucide";
  icon: IconComponent;
  /** The row's hotkey, one key per item; empty when the row has none. */
  keys: readonly string[];
};

type DrawingToolSection = {
  /** The fly-out's CAPS section heading; `null` for a section without one. */
  heading: string | null;
  entries: readonly DrawingToolIconEntry[];
};

type DrawingToolGroup = {
  /** The group button's tooltip. */
  label: string;
  sections: readonly DrawingToolSection[];
};

type DrawingToolbarSlot = { kind: "button"; entry: DrawingToolIconEntry } | { kind: "separator" };

function kit(
  label: string,
  name: string,
  icon: IconComponent,
  keys: readonly string[] = [],
): DrawingToolIconEntry {
  return { label, name, source: "kit", icon, keys };
}

function lucide(
  label: string,
  name: string,
  icon: IconComponent,
  keys: readonly string[] = [],
): DrawingToolIconEntry {
  return { label, name, source: "lucide", icon, keys };
}

/**
 * Every fly-out of the left drawing toolbar whose rows have icons, in toolbar order with the
 * sections and rows of the reference fly-outs. Options strategies and AI range are not built, so
 * they have no icons; toggle rows ("Values tooltip on long press", "Snap to indicators") and the
 * text-only rows of the lock, hide, sync and remove fly-outs have none either. The Icons group
 * opens the emoji panel, whose rows are the glyphs themselves.
 */
const flyouts: readonly DrawingToolGroup[] = [
  {
    label: "Cursors",
    sections: [
      {
        heading: null,
        entries: [
          kit("Cross", "CrossCursorIcon", CrossCursorIcon),
          kit("Horizontal cursor", "HorizontalCursorIcon", HorizontalCursorIcon),
          kit("Vertical cursor", "VerticalCursorIcon", VerticalCursorIcon),
          lucide("Dot", "Dot", Dot),
          lucide("Arrow", "MousePointer2", MousePointer2),
          kit("Demonstration", "DemonstrationCursorIcon", DemonstrationCursorIcon),
          lucide("Magic", "WandSparkles", WandSparkles),
        ],
      },
      { heading: null, entries: [lucide("Eraser", "Eraser", Eraser)] },
    ],
  },
  {
    label: "Trend tools",
    sections: [
      {
        heading: "Lines",
        entries: [
          kit("Trendline", "TrendLineIcon", TrendLineIcon, ["Alt", "T"]),
          kit("Ray", "RayIcon", RayIcon),
          kit("Info line", "InfoLineIcon", InfoLineIcon),
          kit("Extended line", "ExtendedLineIcon", ExtendedLineIcon),
          kit("Trend angle", "TrendAngleIcon", TrendAngleIcon),
          kit("Horizontal line", "HorizontalLineIcon", HorizontalLineIcon, ["Alt", "H"]),
          kit("Horizontal ray", "HorizontalRayIcon", HorizontalRayIcon, ["Alt", "J"]),
          kit("Vertical line", "VerticalLineIcon", VerticalLineIcon, ["Alt", "V"]),
          kit("Crossline", "CrossLineIcon", CrossLineIcon, ["Alt", "C"]),
        ],
      },
      {
        heading: "Channels",
        entries: [
          kit("Parallel channel", "ParallelChannelIcon", ParallelChannelIcon),
          kit("Regression trend", "RegressionTrendIcon", RegressionTrendIcon),
          kit("Flat top/bottom", "FlatTopBottomIcon", FlatTopBottomIcon),
          kit("Disjoint channel", "DisjointChannelIcon", DisjointChannelIcon),
        ],
      },
      {
        heading: "Pitchforks",
        entries: [
          kit("Pitchfork", "PitchforkIcon", PitchforkIcon),
          kit("Schiff pitchfork", "SchiffPitchforkIcon", SchiffPitchforkIcon),
          kit(
            "Modified Schiff pitchfork",
            "ModifiedSchiffPitchforkIcon",
            ModifiedSchiffPitchforkIcon,
          ),
          kit("Inside pitchfork", "InsidePitchforkIcon", InsidePitchforkIcon),
        ],
      },
    ],
  },
  {
    label: "Gann and Fibonacci tools",
    sections: [
      {
        heading: "Fibonacci",
        entries: [
          kit("Fib retracement", "FibRetracementIcon", FibRetracementIcon, ["Alt", "F"]),
          kit(
            "Trend-based fib extension",
            "TrendBasedFibExtensionIcon",
            TrendBasedFibExtensionIcon,
          ),
          kit("Fib channel", "FibChannelIcon", FibChannelIcon),
          kit("Fib time zone", "FibTimeZoneIcon", FibTimeZoneIcon),
          kit("Fib speed resistance fan", "FibSpeedResistanceFanIcon", FibSpeedResistanceFanIcon),
          kit("Trend-based fib time", "TrendBasedFibTimeIcon", TrendBasedFibTimeIcon),
          kit("Fib circles", "FibCirclesIcon", FibCirclesIcon),
          kit("Fib spiral", "FibSpiralIcon", FibSpiralIcon),
          kit(
            "Fib speed resistance arcs",
            "FibSpeedResistanceArcsIcon",
            FibSpeedResistanceArcsIcon,
          ),
          kit("Fib wedge", "FibWedgeIcon", FibWedgeIcon),
          kit("Pitchfan", "PitchfanIcon", PitchfanIcon),
        ],
      },
      {
        heading: "Gann",
        entries: [
          kit("Gann box", "GannBoxIcon", GannBoxIcon),
          kit("Gann square fixed", "GannSquareFixedIcon", GannSquareFixedIcon),
          kit("Gann square", "GannSquareIcon", GannSquareIcon),
          kit("Gann fan", "GannFanIcon", GannFanIcon),
        ],
      },
    ],
  },
  {
    label: "Patterns",
    sections: [
      {
        heading: "Chart patterns",
        entries: [
          kit("XABCD pattern", "XabcdPatternIcon", XabcdPatternIcon),
          kit("Cypher pattern", "CypherPatternIcon", CypherPatternIcon),
          kit("Head and shoulders", "HeadAndShouldersIcon", HeadAndShouldersIcon),
          kit("ABCD pattern", "AbcdPatternIcon", AbcdPatternIcon),
          kit("Triangle pattern", "TrianglePatternIcon", TrianglePatternIcon),
          kit("Three drives pattern", "ThreeDrivesPatternIcon", ThreeDrivesPatternIcon),
        ],
      },
      {
        heading: "Elliott waves",
        entries: [
          kit("Elliott impulse wave (1·2·3·4·5)", "ElliottImpulseWaveIcon", ElliottImpulseWaveIcon),
          kit(
            "Elliott correction wave (A·B·C)",
            "ElliottCorrectionWaveIcon",
            ElliottCorrectionWaveIcon,
          ),
          kit(
            "Elliott triangle wave (A·B·C·D·E)",
            "ElliottTriangleWaveIcon",
            ElliottTriangleWaveIcon,
          ),
          kit(
            "Elliott double combo wave (W·X·Y)",
            "ElliottDoubleComboWaveIcon",
            ElliottDoubleComboWaveIcon,
          ),
          kit(
            "Elliott triple combo wave (W·X·Y·X·Z)",
            "ElliottTripleComboWaveIcon",
            ElliottTripleComboWaveIcon,
          ),
        ],
      },
      {
        heading: "Cycles",
        entries: [
          kit("Cyclic lines", "CyclicLinesIcon", CyclicLinesIcon),
          kit("Time cycles", "TimeCyclesIcon", TimeCyclesIcon),
          kit("Sine line", "SineLineIcon", SineLineIcon),
        ],
      },
    ],
  },
  {
    label: "Forecasting and measurement tools",
    sections: [
      {
        heading: "Forecasting",
        entries: [
          kit("Long position", "LongPositionIcon", LongPositionIcon),
          kit("Short position", "ShortPositionIcon", ShortPositionIcon),
          kit("Position forecast", "PositionForecastIcon", PositionForecastIcon),
          kit("Bars pattern", "BarsPatternIcon", BarsPatternIcon),
          kit("Ghost feed", "GhostFeedIcon", GhostFeedIcon),
          kit("Forecast", "ForecastIcon", ForecastIcon),
          kit("Sector", "SectorIcon", SectorIcon),
        ],
      },
      {
        heading: "Volume-based",
        entries: [
          kit("Anchored VWAP", "AnchoredVwapIcon", AnchoredVwapIcon),
          kit(
            "Fixed range volume profile",
            "FixedRangeVolumeProfileIcon",
            FixedRangeVolumeProfileIcon,
          ),
          kit("Anchored volume profile", "AnchoredVolumeProfileIcon", AnchoredVolumeProfileIcon),
        ],
      },
      {
        heading: "Measurers",
        entries: [
          kit("Price range", "PriceRangeIcon", PriceRangeIcon),
          kit("Date range", "DateRangeIcon", DateRangeIcon),
          kit("Date and price range", "DateAndPriceRangeIcon", DateAndPriceRangeIcon),
        ],
      },
    ],
  },
  {
    label: "Geometric shapes",
    sections: [
      {
        heading: "Brushes",
        entries: [
          lucide("Brush", "Brush", Brush),
          lucide("Highlighter", "Highlighter", Highlighter),
        ],
      },
      {
        heading: "Arrows",
        entries: [
          kit("Arrow marker", "ArrowMarkerIcon", ArrowMarkerIcon),
          lucide("Arrow", "MoveUpRight", MoveUpRight),
          lucide("Arrow mark up", "ArrowBigUp", ArrowBigUp),
          lucide("Arrow mark down", "ArrowBigDown", ArrowBigDown),
        ],
      },
      {
        heading: "Shapes",
        entries: [
          lucide("Rectangle", "RectangleHorizontal", RectangleHorizontal, ["Alt", "Shift", "R"]),
          kit("Rotated rectangle", "RotatedRectangleIcon", RotatedRectangleIcon),
          kit("Path", "PathIcon", PathIcon),
          lucide("Circle", "Circle", Circle),
          lucide("Ellipse", "Ellipse", Ellipse),
          kit("Polyline", "PolylineIcon", PolylineIcon),
          lucide("Triangle", "Triangle", Triangle),
          kit("Arc", "ArcIcon", ArcIcon),
          lucide("Curve", "Spline", Spline),
          kit("Double curve", "DoubleCurveIcon", DoubleCurveIcon),
        ],
      },
    ],
  },
  {
    label: "Annotation tools",
    sections: [
      {
        heading: "Text & notes",
        entries: [
          lucide("Text", "Type", Type),
          lucide("Note", "StickyNote", StickyNote),
          kit("Price note", "PriceNoteIcon", PriceNoteIcon),
          lucide("Pin", "MapPin", MapPin),
          lucide("Table", "Table", Table),
          lucide("Callout", "MessageSquare", MessageSquare),
          lucide("Comment", "MessageCircle", MessageCircle),
          lucide("Price label", "Tag", Tag),
          lucide("Signpost", "Signpost", Signpost),
          lucide("Flag mark", "Flag", Flag),
        ],
      },
      { heading: "Content", entries: [lucide("Image", "ImageIcon", ImageIcon)] },
    ],
  },
  {
    label: "Magnets",
    sections: [
      {
        heading: null,
        entries: [
          kit("Weak magnet", "WeakMagnetIcon", WeakMagnetIcon),
          kit("Strong magnet", "StrongMagnetIcon", StrongMagnetIcon),
        ],
      },
    ],
  },
];

/**
 * The left drawing toolbar, top to bottom: each group button shows its first row until a row is
 * used, then the last used row. Sync drawings shows only in a multi-chart layout.
 */
const toolbar: readonly DrawingToolbarSlot[] = [
  { kind: "button", entry: kit("Cursors", "CrossCursorIcon", CrossCursorIcon) },
  { kind: "button", entry: kit("Trend tools", "TrendLineIcon", TrendLineIcon) },
  {
    kind: "button",
    entry: kit("Gann and Fibonacci tools", "FibRetracementIcon", FibRetracementIcon),
  },
  { kind: "button", entry: kit("Patterns", "XabcdPatternIcon", XabcdPatternIcon) },
  {
    kind: "button",
    entry: kit("Forecasting and measurement tools", "LongPositionIcon", LongPositionIcon),
  },
  { kind: "button", entry: lucide("Geometric shapes", "Brush", Brush) },
  { kind: "button", entry: lucide("Annotation tools", "Type", Type) },
  { kind: "button", entry: lucide("Icons", "Smile", Smile) },
  { kind: "separator" },
  { kind: "button", entry: lucide("Measure", "Ruler", Ruler, ["Shift", "Click"]) },
  { kind: "button", entry: lucide("Zoom in", "ZoomIn", ZoomIn) },
  { kind: "separator" },
  { kind: "button", entry: kit("Magnets", "WeakMagnetIcon", WeakMagnetIcon) },
  { kind: "button", entry: kit("Keep drawing", "KeepDrawingIcon", KeepDrawingIcon) },
  { kind: "button", entry: lucide("Lock options", "LockOpen", LockOpen) },
  { kind: "button", entry: kit("Hide all drawings", "HideDrawingsIcon", HideDrawingsIcon) },
  { kind: "button", entry: lucide("Sync drawings", "Globe", Globe) },
  { kind: "separator" },
  { kind: "button", entry: lucide("Remove objects", "Trash2", Trash2) },
];

/**
 * Utility buttons whose icon follows their chosen option or state, while their fly-out rows are
 * text only, as in the reference. (The Magnets button shows the icon of its chosen fly-out row.)
 */
const buttonStates: readonly DrawingToolGroup[] = [
  {
    label: "Lock options",
    sections: [
      {
        heading: null,
        entries: [
          lucide("Unlocked", "LockOpen", LockOpen),
          lucide("Locked (Lock drawings, Lock indicators or Lock all)", "Lock", Lock),
        ],
      },
    ],
  },
  {
    label: "Hide options",
    sections: [
      {
        heading: null,
        entries: [
          kit("Hide drawings", "HideDrawingsIcon", HideDrawingsIcon, ["Ctrl", "Alt", "H"]),
          kit("Hide indicators", "HideIndicatorsIcon", HideIndicatorsIcon),
          kit(
            "Hide positions and orders",
            "HidePositionsAndOrdersIcon",
            HidePositionsAndOrdersIcon,
          ),
          lucide("Hide all", "Eye", Eye),
        ],
      },
    ],
  },
  {
    label: "Sync drawings",
    sections: [
      {
        heading: null,
        entries: [
          lucide("Not synced", "Link2Off", Link2Off),
          lucide("Sync in layout", "Link2", Link2),
          lucide("Sync globally", "Globe", Globe),
        ],
      },
    ],
  },
  {
    label: "Zoom in",
    sections: [
      {
        heading: null,
        entries: [
          lucide("Zoom in", "ZoomIn", ZoomIn),
          lucide("Zoom out (while zoomed by the tool)", "ZoomOut", ZoomOut),
        ],
      },
    ],
  },
];

/** Every kit drawing-tool icon, in toolbar order, each once. */
const kitIcons = [...flyouts, ...buttonStates]
  .flatMap((group) => group.sections.flatMap((section) => section.entries))
  .concat(toolbar.flatMap((slot) => (slot.kind === "button" ? [slot.entry] : [])))
  .filter((entry) => entry.source === "kit")
  .filter((entry, index, entries) => entries.findIndex((e) => e.name === entry.name) === index);

const sizes: readonly IconSize[] = ["sm", "md", "lg"];

function renderGroups(groups: readonly DrawingToolGroup[]) {
  return (
    <div className="flex flex-wrap items-start gap-8">
      {groups.map((group) => (
        <div key={group.label} className="flex w-80 flex-col gap-2">
          <Text as="h3" variant="body-sm" weight="semibold">
            {group.label}
          </Text>
          {group.sections.map((section, index) => (
            <div key={section.heading ?? index} className="flex flex-col gap-2">
              {index > 0 ? <Divider /> : null}
              {section.heading ? (
                <Text as="span" variant="label" tone="muted">
                  {section.heading}
                </Text>
              ) : null}
              {section.entries.map(({ label, name, source, icon, keys }) => (
                <div key={label} className="flex items-center gap-3" title={`${source} ${name}`}>
                  <Icon icon={icon} size="sm" />
                  <Text as="span" variant="body-sm">
                    {label}
                  </Text>
                  {keys.length > 0 ? (
                    <span className="ml-auto flex items-center gap-1">
                      {keys.map((key) => (
                        <Kbd key={key}>{key}</Kbd>
                      ))}
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

const meta: Meta<typeof TrendLineIcon> = {
  title: "Icons/DrawingTool",
  component: TrendLineIcon,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof TrendLineIcon>;

export const Default: Story = {};

/** Every kit drawing-tool icon at every `Icon` size. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {kitIcons.map(({ name, label, icon }) => (
        <div key={name} className="flex items-center gap-4">
          {sizes.map((size) => (
            <Icon key={size} icon={icon} size={size} />
          ))}
          <Text as="span" variant="caption" tone="muted">
            {label} · {name}
          </Text>
        </div>
      ))}
    </div>
  ),
};

/** Labelled: with an `aria-label` the icon is announced instead of hidden. */
export const Labelled: Story = {
  args: { role: "img", "aria-label": "Trendline" },
};

/** The left drawing toolbar's buttons, top to bottom, with their separators. */
export const LeftToolbar: Story = {
  render: () => (
    <div className="flex w-10 flex-col items-center gap-3">
      {toolbar.map((slot, index) =>
        slot.kind === "separator" ? (
          <Divider key={`separator-${index}`} />
        ) : (
          <span
            key={slot.entry.label}
            className="flex"
            title={`${slot.entry.label} (${slot.entry.source} ${slot.entry.name})`}
          >
            <Icon icon={slot.entry.icon} size="md" aria-label={slot.entry.label} role="img" />
          </span>
        ),
      )}
    </div>
  ),
};

/**
 * Every fly-out with its sections, rows and hotkeys in reference order. Lucide icons are used
 * where one fits; every other row uses a kit icon.
 */
export const Flyouts: Story = {
  render: () => renderGroups(flyouts),
};

/** The icon of each utility button per chosen option or state. */
export const ButtonStates: Story = {
  render: () => renderGroups(buttonStates),
};
