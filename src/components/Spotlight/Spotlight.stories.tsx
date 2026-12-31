import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../Button/Button";
import { Input } from "../Input/Input";
import { Text } from "../Text/Text";
import { Spotlight } from "./Spotlight";

interface StoryStep {
  id: string;
  label: string;
  hint: string;
  secret: boolean;
}

const steps: readonly StoryStep[] = [
  {
    id: "name",
    label: "Key name",
    hint: "Name the key so you can tell your accounts apart.",
    secret: false,
  },
  {
    id: "key",
    label: "API key",
    hint: "Paste the API key from the exchange. Only you type it.",
    secret: true,
  },
  {
    id: "save",
    label: "Save",
    hint: "Save the key. The platform checks it right away.",
    secret: false,
  },
];

const meta: Meta<typeof Spotlight> = {
  title: "Components/Spotlight",
  component: Spotlight,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Spotlight>;

/**
 * A three-step guide over a form. The ring follows its field while the page scrolls or resizes;
 * the API key step is a secret field, so it gets the ring only. The fields stay usable.
 */
export const Guide: Story = {
  render: function GuideStory() {
    // State setters are stable, so each works as the field's ref callback.
    const [nameField, setNameField] = useState<HTMLElement | null>(null);
    const [keyField, setKeyField] = useState<HTMLElement | null>(null);
    const [saveButton, setSaveButton] = useState<HTMLElement | null>(null);
    const elements: Record<string, HTMLElement | null> = {
      name: nameField,
      key: keyField,
      save: saveButton,
    };
    const [index, setIndex] = useState<number | null>(0);
    const step = index === null ? null : steps[index];
    const last = index === steps.length - 1;
    return (
      <div className="flex max-w-sm flex-col gap-4">
        <div ref={setNameField}>
          <Input label="Key name" placeholder="Main account" />
        </div>
        <div ref={setKeyField}>
          <Input label="API key" placeholder="Paste the key" />
        </div>
        <div className="h-40" />
        <div ref={setSaveButton} className="self-start">
          <Button type="button">Save key</Button>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => setIndex(0)}>
            Start again
          </Button>
          {step !== null && step.secret ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setIndex(index === null ? null : index + 1)}
            >
              Next (the secret step has no bubble)
            </Button>
          ) : null}
          <Text variant="caption" tone="muted">
            {step === null ? "Guide finished" : `Step ${(index ?? 0) + 1}: ${step.label}`}
          </Text>
        </div>
        <Spotlight
          target={step === null ? null : (elements[step.id] ?? null)}
          secret={step?.secret ?? false}
          step={index === null ? null : `Step ${index + 1} of ${steps.length}`}
          hint={step?.hint}
          onNext={last || index === null ? undefined : () => setIndex(index + 1)}
          onDone={last ? () => setIndex(null) : undefined}
          onClose={() => setIndex(null)}
        />
      </div>
    );
  },
};

interface StoryPlace {
  /** Place in the box, fractions of its width and height. */
  x: number;
  y: number;
  hint: string;
}

/** Two dots in a box: places with no element of their own, given as rect getters. */
const places: readonly StoryPlace[] = [
  { x: 0.25, y: 0.6, hint: "The swing low: the forecast starts here." },
  { x: 0.7, y: 0.3, hint: "The target: the forecast ends here." },
];

/**
 * A tour over computed places: each stop frames a point of the box below through a rect getter
 * (read every frame, so the ring follows the box while the page scrolls), with "n/N", Back,
 * Next, End and Done on the last stop.
 */
export const Tour: Story = {
  render: function TourStory() {
    const [box, setBox] = useState<HTMLElement | null>(null);
    const [index, setIndex] = useState<number | null>(0);
    const place = index === null ? null : places[index];
    const last = index === places.length - 1;
    const pointAt = (x: number, y: number) => () => {
      if (box === null) return null;
      const r = box.getBoundingClientRect();
      const left = r.left + x * r.width - 4;
      const top = r.top + y * r.height - 4;
      return { left, top, right: left + 8, bottom: top + 8 };
    };
    return (
      <div className="flex max-w-md flex-col gap-3">
        <div
          ref={setBox}
          className="relative h-48 border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900"
        >
          {places.map((p) => (
            <span
              key={p.hint}
              className="absolute size-2 -translate-x-1/2 -translate-y-1/2 bg-emerald-500"
              style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => setIndex(0)}>
            Start the tour
          </Button>
          <Text variant="caption" tone="muted">
            {index === null ? "Tour ended" : `Stop ${index + 1} of ${places.length}`}
          </Text>
        </div>
        <Spotlight
          target={place === null ? null : pointAt(place.x, place.y)}
          step={index === null ? null : `${index + 1}/${places.length}`}
          hint={place?.hint}
          onBack={index === null || index === 0 ? undefined : () => setIndex(index - 1)}
          onNext={last || index === null ? undefined : () => setIndex(index + 1)}
          onDone={last ? () => setIndex(null) : undefined}
          onEnd={last ? undefined : () => setIndex(null)}
        />
      </div>
    );
  },
};
