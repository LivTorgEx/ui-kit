import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Text } from "../Text/Text";
import {
  DIRECTORY_FAILING_QUERY,
  DIRECTORY_PEOPLE,
  searchDirectory,
} from "../../stories/searchDirectory";
import { Autocomplete, type AutocompleteSelectOption } from "./Autocomplete";

const COLOR_OPTIONS: AutocompleteSelectOption<string>[] = [
  { value: "teal", label: "Teal", hint: "Cool", group: "Cool" },
  { value: "sky", label: "Sky", hint: "Cool", group: "Cool" },
  { value: "violet", label: "Violet", hint: "Cool", group: "Cool" },
  { value: "amber", label: "Amber", hint: "Warm", group: "Warm" },
  { value: "rose", label: "Rose", hint: "Warm", group: "Warm", badge: { label: "New" } },
  { value: "orange", label: "Orange", hint: "Warm", group: "Warm", disabled: true },
];

/**
 * Single-choice picker with a search field. It filters `options` as the user types, or, with
 * `loadOptions` (async mode), loads the options for the typed text: debounced, aborted when the
 * text changes or the list closes, with loading, error and too-short messages. A picked option
 * keeps its label when it is not among the loaded options.
 */
const meta: Meta<typeof Autocomplete<string>> = {
  title: "Components/Autocomplete",
  component: Autocomplete,
  tags: ["autodocs"],
  argTypes: {
    label: { control: "text" },
    placeholder: { control: "text" },
    searchPlaceholder: { control: "text" },
    emptyText: { control: "text" },
    disabled: { control: "boolean" },
    variant: { control: "select", options: ["default", "compact"] },
    contentWidth: { control: "select", options: ["trigger", "wide"] },
    options: { control: false },
    value: { control: false },
    onChange: { control: false },
    loadOptions: { control: false },
  },
};

export default meta;
type Story = StoryObj<typeof Autocomplete<string>>;

export const Default: Story = {
  render: function DefaultStory(args) {
    const [value, setValue] = useState<string | null>(null);
    return (
      <div className="max-w-sm">
        <Autocomplete<string> {...args} options={COLOR_OPTIONS} value={value} onChange={setValue} />
      </div>
    );
  },
  args: { label: "Color", placeholder: "Pick a color", searchPlaceholder: "Search colors..." },
};

/**
 * Async mode: type at least 2 characters ("an", "#31", "region b"). Each request takes 600 ms;
 * typing aborts the previous one. Type "error" to see the error text.
 */
export const Async: StoryObj<typeof Autocomplete<number>> = {
  render: function AsyncStory() {
    const [value, setValue] = useState<number | null>(null);
    return (
      <div className="flex max-w-sm flex-col gap-3">
        <Autocomplete<number>
          label="Person"
          placeholder="Any person"
          searchPlaceholder="Email, name or #id"
          options={[]}
          value={value}
          onChange={setValue}
          loadOptions={searchDirectory}
          minChars={2}
          loadingText="Searching..."
          errorText="Search failed. Edit the text to try again."
          emptyText="No people match."
        />
        <Text variant="caption" tone="muted">
          Selected id: {value ?? "none"}. Type &quot;{DIRECTORY_FAILING_QUERY}&quot; for the error.
        </Text>
      </div>
    );
  },
};

/**
 * A value restored from the URL: `options` supplies its label until the user searches, and the
 * label stays when the loaded options do not contain it. `minChars={0}` loads on open.
 */
export const AsyncRestoredValue: StoryObj<typeof Autocomplete<number>> = {
  render: function AsyncRestoredValueStory() {
    const [value, setValue] = useState<number | null>(47);
    const restored = DIRECTORY_PEOPLE.filter((person) => person.value === 47);
    return (
      <div className="max-w-sm">
        <Autocomplete<number>
          label="Person"
          placeholder="Any person"
          searchPlaceholder="Email, name or #id"
          options={restored}
          value={value}
          onChange={setValue}
          loadOptions={searchDirectory}
          minChars={0}
        />
      </div>
    );
  },
};
