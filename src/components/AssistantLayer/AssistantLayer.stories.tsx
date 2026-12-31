import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../Button/Button";
import { Dialog } from "../Dialog/Dialog";
import { Drawer } from "../Drawer/Drawer";
import { Input } from "../Input/Input";
import { Spotlight } from "../Spotlight/Spotlight";
import { Text } from "../Text/Text";
import { AssistantLayer } from "./AssistantLayer";
import { useModalSurfaces } from "./useModalSurfaces";

const meta: Meta<typeof AssistantLayer> = {
  title: "Components/AssistantLayer",
  component: AssistantLayer,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof AssistantLayer>;

/**
 * The assistant box (bottom right) lives in the layer: it stays clickable above the drawer and
 * inside the draggable dialog, and its Escape leaves the drawer open. "Point at the field" shows
 * a Spotlight from the layer on a field of the open window.
 */
export const AboveWindows: Story = {
  render: function AboveWindowsStory() {
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [clicks, setClicks] = useState(0);
    const [pointing, setPointing] = useState(false);
    const [field, setField] = useState<HTMLElement | null>(null);
    const surfaces = useModalSurfaces();
    return (
      <div className="flex flex-col items-start gap-3">
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={() => setDrawerOpen(true)}>
            Open drawer
          </Button>
          <Button type="button" variant="secondary" onClick={() => setDialogOpen(true)}>
            Open draggable dialog
          </Button>
        </div>
        <Text variant="caption" tone="muted">
          {surfaces.open ? `Top window: ${surfaces.topKind}` : "No window open"}
        </Text>
        <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Add API key">
          <div ref={setField} className="p-4">
            <Input label="Key name" placeholder="Main account" />
          </div>
        </Drawer>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen} title="TP | SL" draggable>
          <div ref={setField}>
            <Input label="Take profit" placeholder="3,050.00" />
          </div>
        </Dialog>
        <AssistantLayer>
          <div
            className="pointer-events-auto fixed bottom-4 right-4 flex flex-col gap-2 border border-gray-200 bg-white p-3 shadow-lg dark:border-gray-700 dark:bg-gray-950"
            onKeyDown={(event) => {
              if (event.key === "Escape") event.preventDefault();
            }}
          >
            <Text variant="body-sm" weight="semibold">
              Assistant
            </Text>
            <Input label="Ask" placeholder="Type, then press Escape" />
            <div className="flex gap-2">
              <Button type="button" size="sm" onClick={() => setClicks(clicks + 1)}>
                Clicked {clicks}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                pressed={pointing}
                onClick={() => setPointing(!pointing)}
              >
                Point at the field
              </Button>
            </div>
          </div>
          <Spotlight
            target={pointing && (drawerOpen || dialogOpen) ? field : null}
            hint="Type a name here."
            onDone={() => setPointing(false)}
          />
        </AssistantLayer>
      </div>
    );
  },
};
