import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { TextareaField } from "../Field/TextareaField";
import { FileInput } from "../FileInput/FileInput";
import { Text } from "../Text/Text";
import { FileDropzone } from "./FileDropzone";

/**
 * A region that takes dropped files, and pasted files with `acceptPaste`. It can wrap a whole
 * page, so a file dropped anywhere on it never opens in the browser.
 *
 * **Keyboard and screen readers.** The dropzone adds no focus stop, role or keyboard behaviour:
 * drag and drop is pointer-only, so always pair it with a `FileInput` ("Attach files"), which is
 * keyboard operable. The overlay is `aria-hidden` and only repeats what the drop does. Pasting
 * works from any focused element inside the region, for example the text field (Ctrl/Cmd+V with
 * a screenshot on the clipboard). Announce the result yourself in a polite live region, once
 * per batch ("2 files attached"), as the stories do.
 */
const meta: Meta<typeof FileDropzone> = {
  title: "Components/FileDropzone",
  component: FileDropzone,
  tags: ["autodocs"],
  argTypes: {
    onFiles: { control: false },
    children: { control: false },
    overlayLabel: { control: "text" },
  },
  args: {
    overlayLabel: "Drop files to attach them",
    acceptPaste: true,
    disabled: false,
  },
};

export default meta;
type Story = StoryObj<typeof FileDropzone>;

function filesText(count: number) {
  return count === 1 ? "1 file added" : `${count} files added`;
}

export const PageWide: Story = {
  render: function PageWideStory(args) {
    const [names, setNames] = useState<readonly string[]>([]);
    const [status, setStatus] = useState("");

    const add = (files: readonly File[]) => {
      setNames((current) => [...current, ...files.map((file) => file.name)]);
      setStatus(filesText(files.length));
    };

    return (
      <FileDropzone {...args} onFiles={add}>
        <div className="flex max-w-2xl flex-col gap-4 p-4">
          <Text variant="title" weight="semibold">
            Project notes
          </Text>
          <Text variant="body-sm" tone="muted">
            Drop files anywhere on this page, or paste a screenshot into the field.
          </Text>
          {Array.from({ length: 6 }, (_, index) => (
            <Text key={index} variant="body-sm">
              Paragraph {index + 1}. The overlay label stays in view while a tall region scrolls.
            </Text>
          ))}
          <TextareaField label="Comment" rows={3} placeholder="Write a comment" fieldSize="sm" />
          <div className="flex items-center gap-3">
            <FileInput
              multiple
              variant="secondary"
              size="sm"
              disabled={args.disabled}
              onFiles={add}
            >
              Attach files
            </FileInput>
            <Text as="span" variant="caption" tone="muted">
              {names.length > 0 ? names.join(", ") : "No files yet"}
            </Text>
          </div>
          <p role="status" className="sr-only">
            {status}
          </p>
        </div>
      </FileDropzone>
    );
  },
};

/** Disabled: no overlay, dropped and pasted files are ignored, and the browser opens nothing. */
export const Disabled: Story = {
  args: { disabled: true },
  render: PageWide.render,
};
