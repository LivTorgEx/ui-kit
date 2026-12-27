import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { EyeOff, Magnet } from "lucide-react";
import { Button } from "./Button";

const meta: Meta<typeof Button> = {
  title: "Components/Button",
  component: Button,
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "ghost", "danger", "sell", "icon", "link"],
    },
    size: { control: "select", options: ["sm", "md", "lg"] },
    disabled: { control: "boolean" },
    block: { control: "boolean" },
    pressed: { control: "boolean" },
    children: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = { args: { variant: "primary", children: "Primary Button" } };
export const Secondary: Story = { args: { variant: "secondary", children: "Secondary Button" } };
export const Ghost: Story = { args: { variant: "ghost", children: "Ghost Button" } };
export const Danger: Story = { args: { variant: "danger", children: "Danger Button" } };
/** A sell or open-short order in the red direction colour; `danger` stays for destructive actions. */
export const Sell: Story = { args: { variant: "sell", children: "Sell" } };
export const Icon: Story = { args: { variant: "icon", children: "I" } };
export const Link: Story = { args: { variant: "link", size: "xs", children: "choose files" } };
export const Disabled: Story = {
  args: { variant: "primary", children: "Disabled", disabled: true },
};

/** A toggle button: `pressed` sets `aria-pressed` and the emerald pressed look. */
export const Pressed: Story = {
  args: {
    variant: "icon-ghost",
    size: "sm",
    pressed: true,
    "aria-label": "Magnet",
    children: <Magnet className="h-4 w-4" />,
  },
};

/** Toggles in every variant with a pressed look; click to switch them. */
export const ToggleButtons: Story = {
  render: function ToggleButtonsStory() {
    const [magnet, setMagnet] = useState(true);
    const [hidden, setHidden] = useState(false);
    const [replay, setReplay] = useState(true);
    const [forecast, setForecast] = useState(false);

    return (
      <div className="flex flex-wrap items-center gap-3">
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
        <Button
          type="button"
          variant="icon"
          size="sm"
          aria-label="Hide drawings"
          pressed={hidden}
          onClick={() => setHidden((value) => !value)}
        >
          <EyeOff className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          pressed={replay}
          onClick={() => setReplay((value) => !value)}
        >
          Replay
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          pressed={forecast}
          onClick={() => setForecast((value) => !value)}
        >
          Forecast
        </Button>
      </div>
    );
  },
};

export const BlockRow: Story = {
  render: () => (
    <div className="max-w-sm border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
      <Button variant="ghost" block className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800">
        <span className="text-sm font-semibold text-gray-900 dark:text-white">
          Account settings
        </span>
        <span className="text-xs text-gray-500">Manage profile, security and API keys</span>
      </Button>
      <Button variant="ghost" block className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800">
        <span className="text-sm font-semibold text-gray-900 dark:text-white">Billing</span>
        <span className="text-xs text-gray-500">Plan, invoices and payment methods</span>
      </Button>
    </div>
  ),
};

export const BlockCalendarCell: Story = {
  render: () => (
    <div className="grid w-72 grid-cols-3 gap-px border border-gray-800 bg-gray-800 p-px">
      {[
        { day: 4, pnl: "+12.40" },
        { day: 5, pnl: "−3.15" },
        { day: 6, pnl: "+44.02" },
      ].map(({ day, pnl }) => (
        <div key={day} className="min-h-[100px] bg-gray-900/90 p-1">
          <div className="mb-1 inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] text-gray-300">
            {day}
          </div>
          <Button variant="ghost" block className="gap-0.5 p-1 text-current hover:bg-white/5">
            <span
              className={
                pnl.startsWith("+")
                  ? "text-[11px] font-semibold text-emerald-300"
                  : "text-[11px] font-semibold text-red-300"
              }
            >
              {pnl} USDT
            </span>
            <span className="text-[10px] text-gray-500">vol 320</span>
          </Button>
        </div>
      ))}
    </div>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3 p-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Danger</Button>
      <Button variant="sell">Sell</Button>
      <Button variant="icon" aria-label="Icon">
        I
      </Button>
      <Button variant="primary" disabled>
        Disabled
      </Button>
      <Button variant="primary" size="sm">
        Small
      </Button>
      <Button variant="primary" size="lg">
        Large
      </Button>
    </div>
  ),
};
