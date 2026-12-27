import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Text } from "../Text/Text";
import { Tab } from "./Tab";
import { TabDropdown } from "./TabDropdown";
import { Tabs } from "./Tabs";

const meta = {
  title: "Components/Tabs",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithDropdown: Story = {
  render: function TabsWithDropdownStory() {
    const [orderType, setOrderType] = useState<"limit" | "market">("market");
    const [conditionalType, setConditionalType] = useState<"trigger" | "oco">("trigger");
    const [isConditionalSelected, setIsConditionalSelected] = useState(false);

    return (
      <Tabs ariaLabel="Order type">
        <Tab
          selected={orderType === "limit"}
          onClick={() => {
            setOrderType("limit");
            setIsConditionalSelected(false);
          }}
        >
          Limit
        </Tab>
        <Tab
          selected={orderType === "market"}
          onClick={() => {
            setOrderType("market");
            setIsConditionalSelected(false);
          }}
        >
          Market
        </Tab>
        <TabDropdown<"trigger" | "oco">
          value={conditionalType}
          selected={isConditionalSelected}
          ariaLabel="Conditional order type"
          options={[
            {
              value: "trigger",
              label: "Trigger",
              description: "Place one stop loss or take profit",
            },
            {
              value: "oco",
              label: "SL/TP (OCO)",
              description: "Place linked stop loss and take profit",
            },
          ]}
          onValueChange={(value) => {
            setConditionalType(value);
            setIsConditionalSelected(true);
          }}
        >
          {conditionalType === "oco" ? "SL/TP" : "Trigger"}
        </TabDropdown>
      </Tabs>
    );
  },
};

const settingsSections = ["Symbol", "Status line", "Scales and lines", "Canvas", "Alerts"] as const;

/**
 * A column of tabs at the left of a settings panel (`orientation="vertical"`): Up / Down move
 * between the tabs and select them, Home / End jump to the ends; the list is as wide as its
 * widest tab and the selected tab carries the emerald line at its left.
 */
export const Vertical: Story = {
  render: function VerticalTabsStory() {
    const [section, setSection] = useState<(typeof settingsSections)[number]>("Symbol");

    return (
      <div className="flex h-72 gap-4">
        <Tabs ariaLabel="Settings sections" orientation="vertical">
          {settingsSections.map((value, index) => (
            <Tab
              key={value}
              id={`settings-tab-${index}`}
              selected={section === value}
              onClick={() => setSection(value)}
            >
              {value}
            </Tab>
          ))}
        </Tabs>
        <div
          role="tabpanel"
          aria-labelledby={`settings-tab-${settingsSections.indexOf(section)}`}
          className="min-w-0 flex-1"
        >
          <Text as="p" variant="caption" tone="muted">
            {section}
          </Text>
        </div>
      </div>
    );
  },
};

const resultSections = [
  "Equity chart",
  "Performance",
  "Trades analysis",
  "Trades",
  "Properties",
  "Diagnostics (1)",
] as const;

/**
 * `scroll`: a row of tabs in a container too narrow for them. The arrow at an end shows while
 * tabs are hidden on its side and scrolls them; the wheel, touch and Left/Right focus scroll them
 * too, and the selected tab is kept in view.
 */
export const Scrolling: Story = {
  render: function ScrollingTabsStory() {
    const [section, setSection] = useState<(typeof resultSections)[number]>("Equity chart");

    return (
      <div className="flex w-80 min-w-0">
        <Tabs ariaLabel="Simulation result" fullWidth={false} scroll>
          {resultSections.map((value) => (
            <Tab key={value} selected={section === value} onClick={() => setSection(value)}>
              {value}
            </Tab>
          ))}
        </Tabs>
      </div>
    );
  },
};
