import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Download, FileText, Music, Play, RotateCcw } from "lucide-react";
import { sampleImage, sampleToneWav } from "../../stories/sampleMedia";
import { Badge } from "../Badge/Badge";
import { Button } from "../Button/Button";
import { MediaFrame } from "../MediaFrame/MediaFrame";
import { AttachmentTile } from "./AttachmentTile";

const SCREENSHOT = sampleImage({ width: 640, height: 400, label: "Screenshot" });
const POSTER = sampleImage({ width: 640, height: 360, label: "Video", background: "#111827" });
const TONE = sampleToneWav();
const noop = () => {};

/**
 * A file as a card with a fixed-ratio preview area. With `onOpen` the preview area is a real
 * button, named by the image `alt` or the file name. The remove button and the actions are
 * separate buttons. Upload progress is a `progressbar` named by the file name; it is not a live
 * region, so announce the start and end of an upload yourself, never each percent.
 */
const meta: Meta<typeof AttachmentTile> = {
  title: "Components/AttachmentTile",
  component: AttachmentTile,
  tags: ["autodocs"],
  argTypes: {
    status: {
      control: "select",
      options: ["ready", "uploading", "finishing", "error", "removed"],
    },
    progress: { control: { type: "range", min: 0, max: 100 } },
    preview: { control: false },
    icon: { control: false },
    badge: { control: false },
    actions: { control: false },
    children: { control: false },
    onOpen: { control: false },
    onRemove: { control: false },
  },
  args: {
    name: "screenshot-2026-12-12.png",
    meta: "120 KB",
    preview: { src: SCREENSHOT, alt: "Image: screenshot-2026-12-12.png" },
    status: "ready",
    progress: 60,
    onOpen: noop,
    onRemove: noop,
  },
  decorators: [
    (Story) => (
      <div className="w-56">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof AttachmentTile>;

export const Default: Story = {};

function RetryButton() {
  return (
    <Button type="button" variant="secondary" size="xs">
      <span className="inline-flex items-center gap-1">
        <RotateCcw aria-hidden="true" className="h-3 w-3" />
        Retry
      </span>
    </Button>
  );
}

/** Every state side by side, as in a gallery grid. */
export const States: Story = {
  decorators: [
    (Story) => (
      <div className="max-w-4xl">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-3">
      <AttachmentTile
        name="screenshot.png"
        meta="120 KB"
        preview={{ src: SCREENSHOT, alt: "Image: screenshot.png" }}
        onOpen={noop}
      />
      <AttachmentTile
        name="walkthrough.mp4"
        meta="18.4 MB"
        preview={{ src: POSTER, alt: "Video: walkthrough.mp4" }}
        badge={
          <Badge variant="default" icon={<Play />}>
            0:42
          </Badge>
        }
        onOpen={noop}
      />
      <AttachmentTile
        name="report.pdf"
        meta="2.1 MB"
        icon={<FileText />}
        message="Download only"
        actions={
          <Button type="button" variant="secondary" size="xs">
            <span className="inline-flex items-center gap-1">
              <Download aria-hidden="true" className="h-3 w-3" />
              Download
            </span>
          </Button>
        }
      />
      <AttachmentTile
        name="upload.png"
        meta="2.4 MB"
        preview={{ src: SCREENSHOT, alt: "Image: upload.png" }}
        status="uploading"
        progress={60}
        onRemove={noop}
        removeLabel="Cancel upload of upload.png"
      />
      <AttachmentTile
        name="clip.mp4"
        meta="12 MB"
        icon={<Play />}
        status="finishing"
        message="Finishing…"
        onRemove={noop}
        removeLabel="Cancel upload of clip.mp4"
      />
      <AttachmentTile
        name="shot.png"
        meta="3.1 MB"
        status="error"
        message="The upload was interrupted. Try again."
        actions={<RetryButton />}
        onRemove={noop}
      />
      <AttachmentTile
        name="old-notes.txt"
        status="removed"
        icon={<FileText />}
        message="File deleted by alex"
      />
    </div>
  ),
};

/** The open button shows and hides an inline audio player (`expanded`). */
export const ExpandedAudio: Story = {
  render: function ExpandedAudioStory() {
    const [expanded, setExpanded] = useState(true);
    return (
      <AttachmentTile
        name="voice-note.wav"
        meta="0:02, 31 KB"
        icon={<Music />}
        expanded={expanded}
        onOpen={() => setExpanded((current) => !current)}
      >
        <MediaFrame kind="audio">
          <audio controls preload="metadata" src={TONE} aria-label="voice-note.wav" />
        </MediaFrame>
      </AttachmentTile>
    );
  },
};

/** A preview that fails to load calls `preview.onError`, for example to fetch a fresh URL. */
export const PreviewError: Story = {
  render: function PreviewErrorStory() {
    const [failed, setFailed] = useState(false);
    return (
      <AttachmentTile
        name="expired.png"
        meta="640 KB"
        preview={
          failed
            ? undefined
            : {
                src: "data:image/png;base64,AAAA",
                alt: "Image: expired.png",
                onError: () => setFailed(true),
              }
        }
        status={failed ? "error" : "ready"}
        message={failed ? "Files could not be loaded." : undefined}
        actions={failed ? <RetryButton /> : undefined}
        onOpen={noop}
      />
    );
  },
};
