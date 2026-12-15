import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Paperclip } from "lucide-react";
import { Text } from "../Text/Text";
import { FileInput } from "./FileInput";

/**
 * A kit `Button` that opens the native file picker and reports the picked files. The hidden
 * file input is out of the tab order, so the button is the only focus stop; Enter or Space opens
 * the picker. `accept` filters the picker only: check type and size in `onFiles`.
 */
const meta: Meta<typeof FileInput> = {
  title: "Components/FileInput",
  component: FileInput,
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "ghost"],
    },
    size: { control: "select", options: ["xs", "sm", "md", "lg"] },
    onFiles: { control: false },
    children: { control: "text" },
  },
  args: {
    children: "Attach files",
    multiple: true,
    variant: "secondary",
    size: "sm",
    disabled: false,
  },
};

export default meta;
type Story = StoryObj<typeof FileInput>;

function formatSize(bytes: number) {
  return bytes < 1024 ? `${bytes} B` : `${Math.round(bytes / 1024)} KB`;
}

export const Default: Story = {
  render: function DefaultStory(args) {
    const [files, setFiles] = useState<readonly File[]>([]);
    return (
      <div className="flex flex-col items-start gap-3">
        <FileInput {...args} onFiles={setFiles} />
        {files.length > 0 ? (
          <ul className="flex flex-col gap-1">
            {files.map((file, index) => (
              <li key={`${file.name}-${index}`}>
                <Text as="span" variant="body-sm">
                  {file.name}
                </Text>{" "}
                <Text as="span" variant="caption" tone="muted">
                  {formatSize(file.size)}
                </Text>
              </li>
            ))}
          </ul>
        ) : (
          <Text variant="body-sm" tone="muted">
            No files picked yet.
          </Text>
        )}
      </div>
    );
  },
};

/** The picker offers images only; the icon is decorative and the text names the button. */
export const ImagesOnly: Story = {
  args: {
    accept: "image/png,image/jpeg,image/gif,image/webp",
    children: (
      <span className="inline-flex items-center gap-1.5">
        <Paperclip aria-hidden="true" className="h-3.5 w-3.5" />
        Attach images
      </span>
    ),
  },
  render: Default.render,
};

export const Disabled: Story = {
  args: { disabled: true },
  render: Default.render,
};
