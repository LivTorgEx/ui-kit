import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileDropzone } from "../FileDropzone/FileDropzone";
import { TextareaField } from "../Field/TextareaField";
import { Text } from "../Text/Text";
import { FileDropHint } from "./FileDropHint";

/**
 * A slim dashed bar that shows a `FileDropzone` area: how to drop or paste files, and an inline
 * "choose files" button (`FileInput`). The bar takes no files itself; the surrounding
 * `FileDropzone` takes dropped and pasted ones.
 */
const meta: Meta<typeof FileDropHint> = {
  title: "Components/FileDropHint",
  component: FileDropHint,
  tags: ["autodocs"],
  argTypes: {
    onFiles: { control: false },
    hint: { control: "text" },
    chooseLabel: { control: "text" },
  },
  args: {
    hint: "Drop files, paste with Ctrl+V, or",
    chooseLabel: "choose files",
    multiple: true,
    disabled: false,
  },
};

export default meta;
type Story = StoryObj<typeof FileDropHint>;

export const UnderTextField: Story = {
  render: function UnderTextFieldStory(args) {
    const [names, setNames] = useState<readonly string[]>([]);
    const add = (files: readonly File[]) =>
      setNames((current) => [...current, ...files.map((file) => file.name)]);

    return (
      <FileDropzone acceptPaste overlayLabel="Drop files to attach them" onFiles={add}>
        <div className="flex max-w-xl flex-col gap-2 p-4">
          <TextareaField label="Comment" placeholder="Write a comment." />
          <FileDropHint {...args} onFiles={add} />
          <Text variant="body-sm" tone="muted" role="status">
            {names.length === 0 ? "No files yet." : names.join(", ")}
          </Text>
        </div>
      </FileDropzone>
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};
