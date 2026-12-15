import type { Meta, StoryObj } from "@storybook/react-vite";
import { LinkProvider } from "../../context/LinkContext";
import { PreventDefaultLink } from "../../stories/PreventDefaultLink";
import { Breadcrumbs } from "./Breadcrumbs";

const meta: Meta<typeof Breadcrumbs> = {
  title: "Components/Breadcrumbs",
  component: Breadcrumbs,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <LinkProvider component={PreventDefaultLink}>
        <Story />
      </LinkProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Breadcrumbs>;

export const Default: Story = {
  args: {
    items: [
      { id: "home", label: "Home", href: "/" },
      { id: "catalog", label: "Catalog", href: "/catalog" },
      { id: "product", label: "Product 42" },
    ],
  },
};

export const WithoutHref: Story = {
  args: {
    items: [
      { id: "home", label: "Home", href: "/" },
      { id: "regions", label: "Regions" },
      { id: "region", label: "Region A" },
    ],
  },
};

export const LongLabels: Story = {
  args: {
    items: [
      { id: "home", label: "Home", href: "/" },
      {
        id: "report",
        label: "Quarterly visitors and orders report for every region",
        href: "/reports/quarterly",
      },
      { id: "detail", label: "Region A detail with an unusually long descriptive title" },
    ],
  },
};

export const SingleItem: Story = {
  args: { items: [{ id: "home", label: "Home" }] },
};
