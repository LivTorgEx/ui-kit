import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pagination } from "./Pagination";

const meta: Meta<typeof Pagination> = {
  title: "Components/Pagination",
  component: Pagination,
  tags: ["autodocs"],
  argTypes: {
    page: { control: { type: "number", min: 0 } },
    totalPages: { control: { type: "number", min: 1 } },
  },
};

export default meta;
type Story = StoryObj<typeof Pagination>;

export const Default: Story = {
  args: { page: 0, totalPages: 5 },
};

export const MiddlePage: Story = {
  args: { page: 2, totalPages: 5 },
};

export const LastPage: Story = {
  args: { page: 4, totalPages: 5 },
};

export const ManyPages: Story = {
  args: { page: 9, totalPages: 24 },
};

export const ManyPagesAtStart: Story = {
  args: { page: 0, totalPages: 24 },
};

export const ManyPagesAtEnd: Story = {
  args: { page: 23, totalPages: 24 },
};

export const SinglePage: Story = {
  args: { page: 0, totalPages: 1 },
};

function InteractiveDemo() {
  const [page, setPage] = useState(0);
  return (
    <div className="bg-gray-900 p-6 rounded-2xl">
      <Pagination page={page} totalPages={10} onPageChange={setPage} />
    </div>
  );
}

export const Interactive: Story = {
  render: () => <InteractiveDemo />,
};

export const CustomLabels: Story = {
  args: {
    page: 1,
    totalPages: 4,
    previousLabel: "Prev",
    nextLabel: "Next",
  },
};

/** Range label on the left, page-size select and page buttons on the right. */
export const WithRangeAndPageSize: Story = {
  render: function WithRangeAndPageSizeStory() {
    const totalItems = 312;
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(25);

    return (
      <Pagination
        page={page}
        totalPages={Math.ceil(totalItems / pageSize)}
        onPageChange={setPage}
        range={{ totalItems, pageSize }}
        pageSizeControl={{
          value: pageSize,
          options: [25, 50, 100],
          onChange: (size) => {
            setPageSize(size);
            setPage(0);
          },
        }}
      />
    );
  },
};

export const RangeOnly: Story = {
  args: { page: 3, totalPages: 13, range: { totalItems: 312, pageSize: 25 } },
};

export const EmptyRange: Story = {
  args: { page: 0, totalPages: 1, range: { totalItems: 0, pageSize: 25 } },
};

export const CustomRangeFormat: Story = {
  args: {
    page: 0,
    totalPages: 3,
    range: { totalItems: 60, pageSize: 25 },
    formatRange: ({ from, to, total }) => `Showing ${from} to ${to} of ${total} visitors`,
  },
};
