import type { Meta, StoryObj } from "@storybook/react-vite";
import { Download } from "lucide-react";
import { Button } from "../Button/Button";
import { CodeBlock } from "./CodeBlock";

const shortCode = `region: Region A
visitors: 12840
orders: 412`;

const longCode = Array.from(
  { length: 60 },
  (_, index) =>
    `order_${String(index + 1).padStart(2, "0")}: { region: "Region ${String.fromCharCode(65 + (index % 5))}", items: ${(index * 7) % 13} }`,
).join("\n");

const wideCode = `SELECT region, count(*) AS visitors, sum(order_total) AS revenue FROM visits JOIN orders USING (visit_id) WHERE visited_at >= now() - interval '30 days' GROUP BY region ORDER BY revenue DESC;`;

const meta: Meta<typeof CodeBlock> = {
  title: "Components/CodeBlock",
  component: CodeBlock,
  tags: ["autodocs"],
  argTypes: {
    wrap: { control: "boolean" },
    copyable: { control: "boolean" },
    maxLines: { control: { type: "number", min: 0 } },
  },
};

export default meta;
type Story = StoryObj<typeof CodeBlock>;

export const Default: Story = {
  args: { code: shortCode, label: "Region summary", language: "yaml" },
};

/** Code longer than `maxLines` (24) is collapsed; the toggle shows every line. */
export const Collapsed: Story = {
  args: { code: longCode, label: "Orders", language: "text" },
};

/** Use the wrap toggle in the toolbar (`aria-pressed`) to switch line wrapping. */
export const LongLines: Story = {
  args: { code: wideCode, label: "Report query", language: "sql" },
};

export const Wrapped: Story = {
  args: { code: wideCode, label: "Report query", language: "sql", wrap: true },
};

export const WithActions: Story = {
  args: {
    code: shortCode,
    label: "Region summary",
    actions: (
      <Button variant="icon-ghost" size="xs" aria-label="Download">
        <Download aria-hidden="true" size={14} />
      </Button>
    ),
  },
};

export const WithoutLabelOrCopy: Story = {
  args: { code: shortCode, copyable: false, ariaLabel: "Region summary" },
};
