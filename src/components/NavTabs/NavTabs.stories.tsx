import type { Meta, StoryObj } from "@storybook/react-vite";
import { LinkProvider } from "../../context/LinkContext";
import { PreventDefaultLink } from "../../stories/PreventDefaultLink";
import { NavTab } from "./NavTab";
import { NavTabs } from "./NavTabs";
import type { NavTabItem } from "./types";

const items: readonly NavTabItem[] = [
  { id: "overview", label: "Overview", href: "/projects/42", match: "exact" },
  { id: "members", label: "Members", href: "/projects/42/members", count: 12 },
  { id: "files", label: "Files", href: "/projects/42/files", count: 318 },
  { id: "activity", label: "Activity", href: "/projects/42/activity" },
  { id: "access", label: "Access", href: "/projects/42/access" },
  { id: "settings", label: "Settings", href: "/projects/42/settings" },
];

/**
 * Link tabs for pages that each have their own URL. Every tab is a real `<a>` rendered through
 * the `LinkProvider` component; the tab matching `currentPath` gets `aria-current="page"`. Tabs
 * that do not fit move into the "More" menu, and the current tab always stays visible.
 */
const meta: Meta<typeof NavTabs> = {
  title: "Components/NavTabs",
  component: NavTabs,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <LinkProvider component={PreventDefaultLink}>
        <Story />
      </LinkProvider>
    ),
  ],
  argTypes: {
    size: { control: "select", options: ["sm", "md"] },
    currentPath: { control: "text" },
    currentId: { control: "text" },
  },
  args: {
    items,
    ariaLabel: "Project sections",
    currentPath: "/projects/42/members",
  },
};

export default meta;
type Story = StoryObj<typeof NavTabs>;

export const Default: Story = {};

export const Medium: Story = {
  args: { size: "md" },
};

/** A nested path keeps its tab current (`match: "prefix"`, the default). */
export const NestedPath: Story = {
  args: { currentPath: "/projects/42/files/report.pdf" },
};

/** In a narrow container the last tabs move into "More". */
export const Overflow: Story = {
  render: (args) => (
    <div className="max-w-[360px]">
      <NavTabs {...args} />
    </div>
  ),
};

/** The current tab stays visible even when it would fall into the menu. */
export const CurrentTabInOverflow: Story = {
  args: { currentPath: "/projects/42/settings" },
  render: (args) => (
    <div className="max-w-[360px]">
      <NavTabs {...args} />
    </div>
  ),
};

const viewItems: readonly NavTabItem[] = [
  { id: "open", label: "Open", href: "/requests", count: 24 },
  { id: "mine", label: "Mine", href: "/requests?view=mine", count: 3 },
  { id: "closed", label: "Closed", href: "/requests?view=closed" },
];

/**
 * Tabs that differ only in their query (list views) share one path, so `currentId` sets the
 * current tab. `null` marks none as current, for example when the filters match no view.
 */
export const CurrentIdOverride: Story = {
  args: {
    items: viewItems,
    ariaLabel: "Request views",
    currentPath: "/requests",
    currentId: "mine",
  },
};

/** `NavTab` on its own, for a custom layout inside your own `<nav>`. */
export const SingleTab: Story = {
  render: () => (
    <nav aria-label="Example" className="flex gap-1">
      <NavTab href="/projects/42" label="Overview" current />
      <NavTab href="/projects/42/members" label="Members" count={12} current={false} />
    </nav>
  ),
};
