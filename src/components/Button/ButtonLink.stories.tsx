import type { Meta, StoryObj } from "@storybook/react-vite";
import { Download } from "lucide-react";
import { LinkProvider } from "../../context/LinkContext";
import { PreventDefaultLink } from "../../stories/PreventDefaultLink";
import { ButtonLink } from "./ButtonLink";

const meta: Meta<typeof ButtonLink> = {
  title: "Components/ButtonLink",
  component: ButtonLink,
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "ghost", "text", "danger", "icon", "icon-ghost"],
    },
    size: { control: "select", options: ["xs", "sm", "md", "lg"] },
    rounded: { control: "select", options: ["md", "none"] },
    external: { control: "boolean" },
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
type Story = StoryObj<typeof ButtonLink>;

export const Primary: Story = {
  args: { href: "/orders/new", children: "New order" },
};

export const Secondary: Story = {
  args: { href: "/orders", variant: "secondary", size: "sm", children: "All orders" },
};

export const External: Story = {
  args: {
    href: "https://example.com",
    variant: "secondary",
    size: "sm",
    external: true,
    children: "Open guide",
  },
};

export const IconOnly: Story = {
  args: {
    href: "/exports/visitors.csv",
    variant: "icon-ghost",
    size: "sm",
    "aria-label": "Download visitors",
    children: <Download aria-hidden="true" className="h-4 w-4" />,
  },
};
