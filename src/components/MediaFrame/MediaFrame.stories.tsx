import { useId, useState, type SyntheticEvent } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Download } from "lucide-react";
import {
  BROKEN_AUDIO_SOURCE,
  BROKEN_VIDEO_SOURCE,
  sampleImage,
  sampleToneWav,
} from "../../stories/sampleMedia";
import { Button } from "../Button/Button";
import { Text } from "../Text/Text";
import { MediaFrame } from "./MediaFrame";

const TONE = sampleToneWav();
const POSTER = sampleImage({ width: 1280, height: 720, label: "Video poster" });

/**
 * The kit's frame around a native `<video controls>` or `<audio controls>`. `video` is a black
 * stage that fills a parent with a fixed size; `audio` is a full-width panel. When the player
 * reports an error, `fallback` replaces it. The native controls are keyboard operable: Tab to
 * them, Space plays, the arrow keys seek and change the volume. Name each player (`aria-label`
 * with the file name, or `aria-labelledby` pointing at its caption).
 */
const meta: Meta<typeof MediaFrame> = {
  title: "Components/MediaFrame",
  component: MediaFrame,
  tags: ["autodocs"],
  argTypes: {
    children: { control: false },
    fallback: { control: false },
  },
};

export default meta;
type Story = StoryObj<typeof MediaFrame>;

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

/** The caption under the player names it (`aria-labelledby`). */
export const Audio: Story = {
  render: function AudioStory() {
    const captionId = useId();
    return (
      <div className="flex max-w-md flex-col gap-2">
        <MediaFrame kind="audio">
          <audio controls preload="metadata" src={TONE} aria-labelledby={captionId} />
        </MediaFrame>
        <Text id={captionId} variant="caption" tone="muted">
          tone.wav, 0:02
        </Text>
      </div>
    );
  },
};

/** In a parent with a fixed height; this sample has a poster and no source, so nothing plays. */
export const Video: Story = {
  render: () => (
    <div className="h-72 max-w-xl">
      <MediaFrame kind="video">
        <video controls preload="none" poster={POSTER} aria-label="intro.mp4" />
      </MediaFrame>
    </div>
  ),
};

/** The source cannot be decoded, so the fallback replaces the player. */
export const CannotPlay: Story = {
  render: () => (
    <div className="flex max-w-xl flex-col gap-4">
      <div className="h-56">
        <MediaFrame
          kind="video"
          fallback={
            <>
              <Text as="p" variant="body-sm">
                This video can&apos;t play in this browser.
              </Text>
              <DownloadButton />
            </>
          }
        >
          <video
            controls
            preload="metadata"
            src={BROKEN_VIDEO_SOURCE}
            aria-label="screen-recording.mp4"
          />
        </MediaFrame>
      </div>
      <MediaFrame
        kind="audio"
        fallback={
          <>
            <Text as="p" variant="body-sm">
              This audio can&apos;t play in this browser.
            </Text>
            <DownloadButton />
          </>
        }
      >
        <audio controls preload="metadata" src={BROKEN_AUDIO_SOURCE} aria-label="voice-note.ogg" />
      </MediaFrame>
    </div>
  ),
};

/**
 * Retry once before the fallback: the first error stops propagation and loads the source again
 * (a page would fetch a fresh URL); the second error reaches the frame, which shows the fallback.
 */
export const RetryOnceThenFallback: Story = {
  render: function RetryOnceStory() {
    const [attempt, setAttempt] = useState(0);

    const onError = (event: SyntheticEvent<HTMLVideoElement>) => {
      if (attempt > 0) return;
      event.stopPropagation();
      setAttempt(1);
    };

    return (
      <div className="flex max-w-xl flex-col gap-2">
        <div className="h-56">
          <MediaFrame
            kind="video"
            fallback={
              <Text as="p" variant="body-sm">
                This video can&apos;t play in this browser.
              </Text>
            }
          >
            <video
              key={attempt}
              controls
              preload="metadata"
              src={`${BROKEN_VIDEO_SOURCE}#attempt-${attempt}`}
              aria-label="screen-recording.mp4"
              onError={onError}
            />
          </MediaFrame>
        </div>
        <Text variant="caption" tone="muted">
          Attempts: {attempt + 1}
        </Text>
      </div>
    );
  },
};
