import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChartArea, ChartCandlestick, ChartLine } from "lucide-react";
import { Divider } from "../../components/Divider/Divider";
import { Icon, type IconComponent, type IconSize } from "../../components/Icon/Icon";
import { Text } from "../../components/Text/Text";
import { BaselineIcon } from "./BaselineIcon";
import { ColumnsIcon } from "./ColumnsIcon";
import { HeikinAshiIcon } from "./HeikinAshiIcon";
import { HighLowIcon } from "./HighLowIcon";
import { HlcAreaIcon } from "./HlcAreaIcon";
import { HollowCandlesIcon } from "./HollowCandlesIcon";
import { KagiIcon } from "./KagiIcon";
import { LineBreakIcon } from "./LineBreakIcon";
import { LineWithMarkersIcon } from "./LineWithMarkersIcon";
import { OhlcBarsIcon } from "./OhlcBarsIcon";
import { PointAndFigureIcon } from "./PointAndFigureIcon";
import { RenkoIcon } from "./RenkoIcon";
import { SessionVolumeProfileIcon } from "./SessionVolumeProfileIcon";
import { StepLineIcon } from "./StepLineIcon";
import { TimePriceOpportunityIcon } from "./TimePriceOpportunityIcon";
import { VolumeCandlesIcon } from "./VolumeCandlesIcon";
import { VolumeFootprintIcon } from "./VolumeFootprintIcon";

type ChartTypeIconEntry = {
  /** The chart type's name in a chart-type menu. */
  label: string;
  /** The kit export name, or the lucide icon used for the type. */
  name: string;
  source: "kit" | "lucide";
  icon: IconComponent;
};

/**
 * A chart-type menu's six groups, in menu order: the kit icons with lucide's candle, line and
 * area icons.
 */
const menuGroups: readonly (readonly ChartTypeIconEntry[])[] = [
  [
    { label: "Bars", name: "OhlcBarsIcon", source: "kit", icon: OhlcBarsIcon },
    { label: "Candles", name: "ChartCandlestick", source: "lucide", icon: ChartCandlestick },
    { label: "Hollow candles", name: "HollowCandlesIcon", source: "kit", icon: HollowCandlesIcon },
    { label: "Volume candles", name: "VolumeCandlesIcon", source: "kit", icon: VolumeCandlesIcon },
  ],
  [
    { label: "Line", name: "ChartLine", source: "lucide", icon: ChartLine },
    {
      label: "Line with markers",
      name: "LineWithMarkersIcon",
      source: "kit",
      icon: LineWithMarkersIcon,
    },
    { label: "Step line", name: "StepLineIcon", source: "kit", icon: StepLineIcon },
  ],
  [
    { label: "Area", name: "ChartArea", source: "lucide", icon: ChartArea },
    { label: "HLC area", name: "HlcAreaIcon", source: "kit", icon: HlcAreaIcon },
    { label: "Baseline", name: "BaselineIcon", source: "kit", icon: BaselineIcon },
  ],
  [
    { label: "Columns", name: "ColumnsIcon", source: "kit", icon: ColumnsIcon },
    { label: "High-low", name: "HighLowIcon", source: "kit", icon: HighLowIcon },
  ],
  [
    {
      label: "Volume footprint",
      name: "VolumeFootprintIcon",
      source: "kit",
      icon: VolumeFootprintIcon,
    },
    {
      label: "Time price opportunity",
      name: "TimePriceOpportunityIcon",
      source: "kit",
      icon: TimePriceOpportunityIcon,
    },
    {
      label: "Session volume profile",
      name: "SessionVolumeProfileIcon",
      source: "kit",
      icon: SessionVolumeProfileIcon,
    },
  ],
  [
    { label: "Heikin Ashi", name: "HeikinAshiIcon", source: "kit", icon: HeikinAshiIcon },
    { label: "Renko", name: "RenkoIcon", source: "kit", icon: RenkoIcon },
    { label: "Line break", name: "LineBreakIcon", source: "kit", icon: LineBreakIcon },
    { label: "Kagi", name: "KagiIcon", source: "kit", icon: KagiIcon },
    {
      label: "Point & figure",
      name: "PointAndFigureIcon",
      source: "kit",
      icon: PointAndFigureIcon,
    },
  ],
];

/** Every kit chart-type icon, in menu order. */
const kitIcons = menuGroups.flat().filter((entry) => entry.source === "kit");

const sizes: readonly IconSize[] = ["sm", "md", "lg"];

const meta: Meta<typeof HollowCandlesIcon> = {
  title: "Icons/ChartType",
  component: HollowCandlesIcon,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof HollowCandlesIcon>;

export const Default: Story = {};

/** Every kit chart-type icon at every `Icon` size. */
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
  args: { role: "img", "aria-label": "Hollow candles" },
};

/**
 * All 20 chart types in chart-type menu order, six groups with separators. Candles, Line and
 * Area use lucide's chart icons; every other type uses a kit icon.
 */
export const ChartTypeMenu: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-2">
      {menuGroups.map((group, index) => (
        <div key={group[0].label} className="flex flex-col gap-2">
          {index > 0 ? <Divider /> : null}
          {group.map(({ label, name, source, icon }) => (
            <div key={label} className="flex items-center gap-3" title={`${source} ${name}`}>
              <Icon icon={icon} size="sm" />
              <Text as="span" variant="body-sm">
                {label}
              </Text>
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};
