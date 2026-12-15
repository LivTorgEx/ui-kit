import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Download, Play } from "lucide-react";
import { sampleImage } from "../../stories/sampleMedia";
import { AttachmentTile } from "../AttachmentTile/AttachmentTile";
import { Badge } from "../Badge/Badge";
import { Button } from "../Button/Button";
import { MediaFrame } from "../MediaFrame/MediaFrame";
import { Text } from "../Text/Text";
import { Lightbox } from "./Lightbox";
import type { LightboxItem } from "./types";

interface SampleFile {
  id: string;
  name: string;
  kind: "image" | "video";
  size: string;
  thumbnail: string;
  original: string;
}

const FILES: readonly SampleFile[] = [
  {
    id: "1",
    name: "dashboard.png",
    kind: "image",
    size: "1.2 MB, 2400 × 1400",
    thumbnail: sampleImage({ width: 480, height: 280, label: "Dashboard" }),
    original: sampleImage({
      width: 2400,
      height: 1400,
      label: "Small text: read it at actual size",
      fontSize: 14,
    }),
  },
  {
    id: "2",
    name: "diagram.png",
    kind: "image",
    size: "320 KB, 900 × 1600",
    thumbnail: sampleImage({ width: 270, height: 480, label: "Diagram", background: "#134e4a" }),
    original: sampleImage({ width: 900, height: 1600, label: "Diagram", background: "#134e4a" }),
  },
  {
    id: "3",
    name: "walkthrough.mp4",
    kind: "video",
    size: "18.4 MB, 0:42",
    thumbnail: sampleImage({ width: 480, height: 270, label: "Video", background: "#111827" }),
    original: sampleImage({ width: 1280, height: 720, label: "Video", background: "#111827" }),
  },
  {
    id: "4",
    name: "small.png",
    kind: "image",
    size: "8 KB, 320 × 200",
    thumbnail: sampleImage({ width: 320, height: 200, label: "Small" }),
    original: sampleImage({ width: 320, height: 200, label: "Small" }),
  },
];

function kindLabel(kind: SampleFile["kind"]) {
  return kind === "image" ? "Image" : "Video";
}

function toItem(file: SampleFile): LightboxItem {
  return {
    id: file.id,
    label: file.name,
    zoomable: file.kind === "image",
    content:
      file.kind === "image" ? (
        <img src={file.original} alt={`Image: ${file.name}`} />
      ) : (
        <MediaFrame
          kind="video"
          fallback={<Text variant="body-sm">This video can&apos;t play in this browser.</Text>}
        >
          {/* A poster without a source; a page passes the video URL. */}
          <video controls preload="none" poster={file.original} aria-label={file.name} />
        </MediaFrame>
      ),
  };
}

const ITEMS = FILES.map(toItem);

/**
 * A full-screen viewer for images and videos on the kit `Dialog`. Prev and Next buttons move
 * between items; the counter and the item name form the dialog title. Zoomable items get a
 * Fit / Actual size toggle; at actual size the item scrolls in both directions.
 *
 * **Keyboard.** Focus starts on Close and stays inside; Esc closes and focus returns to the
 * element that opened the viewer. Left/Right move to the previous and next item, Home/End to
 * the first and last, except while focus is in a video or audio player (the arrows seek there),
 * in a slider (they move it) or in the actual-size stage (Tab to it; the arrows scroll there).
 * Prev and Next always work and stay focusable at the ends (`aria-disabled`).
 *
 * **Screen readers.** The dialog is named by its title, for example "Image 2 of 4:
 * diagram.png". After a move, a polite live region reads the new title. Give images an `alt`;
 * native players are keyboard operable but user media has no captions, so show the name and
 * duration as text (`footer`).
 */
const meta: Meta<typeof Lightbox> = {
  title: "Components/Lightbox",
  component: Lightbox,
  tags: ["autodocs"],
  argTypes: {
    items: { control: false },
    actions: { control: false },
    footer: { control: false },
    onOpenChange: { control: false },
    onIndexChange: { control: false },
    counterLabel: { control: false },
  },
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof Lightbox>;

function DownloadButton() {
  return (
    <Button type="button" variant="secondary" size="xs">
      <span className="inline-flex items-center gap-1.5">
        <Download aria-hidden="true" className="h-3.5 w-3.5" />
        Download
      </span>
    </Button>
  );
}

/** A gallery of tiles; each opens the viewer at its file. */
export const Gallery: Story = {
  render: function GalleryStory() {
    const [open, setOpen] = useState(false);
    const [index, setIndex] = useState(0);
    const file = FILES[index];

    return (
      <div className="max-w-3xl">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3">
          {FILES.map((tile, tileIndex) => (
            <AttachmentTile
              key={tile.id}
              name={tile.name}
              meta={tile.size}
              preview={{ src: tile.thumbnail, alt: `${kindLabel(tile.kind)}: ${tile.name}` }}
              badge={
                tile.kind === "video" ? (
                  <Badge variant="default" icon={<Play />}>
                    0:42
                  </Badge>
                ) : undefined
              }
              onOpen={() => {
                setIndex(tileIndex);
                setOpen(true);
              }}
            />
          ))}
        </div>
        <Lightbox
          open={open}
          onOpenChange={setOpen}
          items={ITEMS}
          index={index}
          onIndexChange={setIndex}
          counterLabel={(at, total) => `${kindLabel(FILES[at].kind)} ${at + 1} of ${total}`}
          footer={
            <span className="flex flex-wrap gap-x-4 gap-y-1">
              <span>Added by alex, 5 min ago</span>
              <span>{file.size}</span>
            </span>
          }
          actions={<DownloadButton />}
        />
      </div>
    );
  },
};

const PAGE_SIZE = 5;
const PAGED_TOTAL = 18;

function pagedItem(position: number): LightboxItem {
  const name = `photo-${String(position + 1).padStart(2, "0")}.png`;
  return {
    id: `photo-${position}`,
    label: name,
    zoomable: true,
    content: (
      <img
        src={sampleImage({ width: 960, height: 640, label: `Photo ${position + 1}` })}
        alt={`Image: ${name}`}
      />
    ),
  };
}

/**
 * `items` holds the loaded start of 18 photos and `total` the full count. Moving past the
 * loaded items shows a loading state until the next page arrives (here after 600 ms).
 */
export const Paged: Story = {
  render: function PagedStory() {
    const [open, setOpen] = useState(false);
    const [index, setIndex] = useState(0);
    const [loaded, setLoaded] = useState(PAGE_SIZE);
    const needed = Math.min(PAGED_TOTAL, (Math.floor(index / PAGE_SIZE) + 1) * PAGE_SIZE);

    useEffect(() => {
      if (needed <= loaded) return;
      const timer = window.setTimeout(() => setLoaded(needed), 600);
      return () => window.clearTimeout(timer);
    }, [needed, loaded]);

    return (
      <div className="flex flex-col items-start gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(true)}>
          Open photos
        </Button>
        <Text variant="caption" tone="muted">
          Loaded {loaded} of {PAGED_TOTAL}
        </Text>
        <Lightbox
          open={open}
          onOpenChange={setOpen}
          items={Array.from({ length: loaded }, (_, position) => pagedItem(position))}
          total={PAGED_TOTAL}
          index={index}
          onIndexChange={setIndex}
          counterLabel={(at, total) => `Image ${at + 1} of ${total}`}
        />
      </div>
    );
  },
};
