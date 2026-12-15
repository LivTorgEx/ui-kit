import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus } from "lucide-react";
import { LinkProvider } from "../../context/LinkContext";
import { PreventDefaultLink } from "../../stories/PreventDefaultLink";
import { Badge } from "../Badge/Badge";
import { Breadcrumbs } from "../Breadcrumbs/Breadcrumbs";
import { Button } from "../Button/Button";
import { PageHeader } from "./PageHeader";

const meta: Meta<typeof PageHeader> = {
  title: "Components/PageHeader",
  component: PageHeader,
  tags: ["autodocs"],
  argTypes: {
    headingLevel: { control: "select", options: [1, 2] },
  },
  decorators: [
    (Story) => (
      <LinkProvider component={PreventDefaultLink}>
        <Story />
      </LinkProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof PageHeader>;

export const Default: Story = {
  args: {
    title: "Orders",
    description: "All orders across regions, newest first.",
  },
};

export const WithActions: Story = {
  args: {
    title: "Orders",
    description: "All orders across regions, newest first.",
    actions: (
      <>
        <Button variant="secondary" size="sm">
          Export
        </Button>
        <Button size="sm">
          <Plus aria-hidden="true" className="mr-1 h-4 w-4" />
          New order
        </Button>
      </>
    ),
  },
};

export const Full: Story = {
  args: {
    title: "Region A",
    description: "Visitors and orders for Region A.",
    breadcrumbs: (
      <Breadcrumbs
        items={[
          { id: "home", label: "Home", href: "/" },
          { id: "regions", label: "Regions", href: "/regions" },
          { id: "region-a", label: "Region A" },
        ]}
      />
    ),
    meta: (
      <>
        <Badge variant="success">Active</Badge>
        <Badge>12 stores</Badge>
      </>
    ),
    actions: (
      <Button variant="secondary" size="sm">
        Edit region
      </Button>
    ),
  },
};

export const SectionHeading: Story = {
  args: {
    title: "Recent visitors",
    description: "Rendered as an h2 inside a page.",
    headingLevel: 2,
  },
};
