import type { Meta, StoryObj } from "@storybook/react-vite";
import { LinkProvider } from "../../context/LinkContext";
import { PreventDefaultLink } from "../../stories/PreventDefaultLink";
import { TextLink } from "./TextLink";

const meta: Meta<typeof TextLink> = {
  title: "Components/TextLink",
  component: TextLink,
  tags: ["autodocs"],
  argTypes: {
    tone: { control: "select", options: ["accent", "muted"] },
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
type Story = StoryObj<typeof TextLink>;

export const Accent: Story = {
  args: { href: "/reports", children: "View reports" },
};

export const Muted: Story = {
  args: { href: "/settings", tone: "muted", children: "Settings" },
};

export const External: Story = {
  args: { href: "https://example.com", external: true, children: "Documentation" },
};

export const InlineInText: Story = {
  render: () => (
    <p className="max-w-md text-sm text-gray-600 dark:text-gray-300">
      Orders from Region A are summarized daily. Open the{" "}
      <TextLink href="/reports/region-a">regional report</TextLink> or read the{" "}
      <TextLink href="https://example.com" external>
        export guide
      </TextLink>
      .
    </p>
  ),
};
