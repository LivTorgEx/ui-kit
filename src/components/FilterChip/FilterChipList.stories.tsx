import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FilterChip } from "./FilterChip";
import { FilterChipList } from "./FilterChipList";

interface ActiveFilter {
  id: string;
  label: string;
}

const initialFilters: readonly ActiveFilter[] = [
  { id: "status", label: "Status: Active" },
  { id: "region", label: "Region: North" },
  { id: "created", label: "Created: last 7 days" },
  { id: "owner", label: "Owner: anna@example.com" },
];

/**
 * Active filters as removable chips, with "Clear all". Removing a chip moves focus to the next
 * chip (or the previous one); removing the last chip, or clearing all, focuses the list.
 */
const meta: Meta<typeof FilterChipList> = {
  title: "Components/FilterChipList",
  component: FilterChipList,
  tags: ["autodocs"],
  argTypes: {
    onClearAll: { control: false },
    children: { control: false },
  },
};

export default meta;
type Story = StoryObj<typeof FilterChipList>;

export const Default: Story = {
  render: function DefaultStory() {
    const [filters, setFilters] = useState(initialFilters);
    return (
      <FilterChipList onClearAll={() => setFilters([])}>
        {filters.map((filter) => (
          <FilterChip
            key={filter.id}
            label={filter.label}
            onRemove={() => setFilters((current) => current.filter(({ id }) => id !== filter.id))}
          />
        ))}
      </FilterChipList>
    );
  },
};

/** A summary before the chips, such as the number of matching rows. It stays when no filter is left. */
export const WithSummary: Story = {
  render: function WithSummaryStory() {
    const [filters, setFilters] = useState(initialFilters.slice(0, 2));
    return (
      <FilterChipList
        summary={filters.length > 0 ? "24 of 310 rows" : "310 rows"}
        clearLabel="Clear filters"
        onClearAll={() => setFilters([])}
      >
        {filters.map((filter) => (
          <FilterChip
            key={filter.id}
            label={filter.label}
            onRemove={() => setFilters((current) => current.filter(({ id }) => id !== filter.id))}
          />
        ))}
      </FilterChipList>
    );
  },
};

/** Long labels truncate inside the chip; the full text stays in the remove button's name. */
export const LongLabel: Story = {
  render: () => (
    <div className="max-w-xs">
      <FilterChipList onClearAll={() => undefined}>
        <FilterChip
          label="Description contains: a very long search phrase that does not fit"
          onRemove={() => undefined}
        />
      </FilterChipList>
    </div>
  ),
};
